import { writeFileSync } from 'node:fs'
import { feature, mergeArcs } from 'topojson-client'
import { topology } from 'topojson-server'

const fetchJson = async (url) => {
  const response = await fetch(url)
  return response.json()
}

const fetchMap = (file) => fetchJson(`https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/${file}`)

// The 50m file is the medium-detail map. The smaller 110m file is missing 30 countries, such as Singapore.
const mediumMap = await fetchMap('countries-50m.json')
const shapes = feature(mediumMap, mediumMap.objects.countries).features

const getShape = (name) => shapes.find((shape) => shape.properties.name === name)

// Tuvalu is missing from the 50m file, so its islands come from the high-detail 10m file.
const detailedMap = await fetchMap('countries-10m.json')
shapes.push(feature(detailedMap, detailedMap.objects.countries).features.find((shape) => shape.properties.name === 'Tuvalu'))

// ---------- Disputed borders: drawn as the UN draws them ----------

// The map file gives these areas to the country that controls them. Natural Earth has their outlines.
const disputedAreas = await fetchJson(
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_breakaway_disputed_areas.geojson',
)

// Puts a point on the same grid as the map file, so that matching points are equal.
const snapToGrid = (point) => {
  const { scale, translate } = mediumMap.transform
  return point.map((value, axis) => Math.round((value - translate[axis]) / scale[axis]) * scale[axis] + translate[axis])
}

const getOutline = (areaName) => {
  const area = disputedAreas.features.find(({ properties }) => properties.BRK_NAME === areaName)
  return area.geometry.coordinates[0].map(snapToGrid)
}

const findPoint = (outline, [x, y]) => outline.findIndex((point) => point[0] === x && point[1] === y)

const addShape = (name, outline) =>
  shapes.push({ type: 'Feature', properties: { name }, geometry: { type: 'Polygon', coordinates: [outline] } })

// Outlines run clockwise. The line starts and ends on the country's outline, and runs clockwise around the area.
const cutOut = (areaName, countryName, line) => {
  const { geometry } = getShape(countryName)
  const outline = geometry.coordinates[0].slice(1)
  const start = findPoint(outline, line[0])
  const fromStart = [...outline.slice(start), ...outline.slice(0, start)]
  const end = findPoint(fromStart, line.at(-1))

  geometry.coordinates = [[...fromStart.slice(0, end), ...line.toReversed()]]
  addShape(areaName, [...line, ...fromStart.slice(end + 1), line[0]])
}

// Crimea is already a separate piece of Russia.
const crimea = getOutline('Crimea')
const russia = getShape('Russia').geometry
russia.coordinates = russia.coordinates.filter(([outline]) => findPoint(crimea, outline[0]) === -1)
addShape('Crimea', crimea)

// The slices are the part of each outline that crosses the country.
cutOut('Golan Heights', 'Israel', getOutline('Golan Heights').slice(4, 16))
cutOut('Moroccan W. Sahara', 'Morocco', getOutline('W. Sahara').slice(46, 63))

// ---------- Joining shapes, and writing the file ----------

const GRID_SIZE = 1e5
const worldMap = topology({ countries: { type: 'FeatureCollection', features: shapes } }, GRID_SIZE)
const { bbox, transform, objects, arcs } = worldMap
const { geometries } = objects.countries

// The UN counts each part as belonging to the whole.
const mergedInto = {
  Somaliland: 'Somalia',
  'N. Cyprus': 'Cyprus',
  Crimea: 'Ukraine',
  'Golan Heights': 'Syria',
  'Moroccan W. Sahara': 'W. Sahara',
}

for (const [partName, wholeName] of Object.entries(mergedInto)) {
  const [part, whole] = [partName, wholeName].map((name) => geometries.find(({ properties }) => properties.name === name))
  Object.assign(whole, mergeArcs(worldMap, [whole, part]))
}

// Australia appears twice with the same id, because the Ashmore and Cartier Islands share its code.
const countries = geometries
  .filter((shape) => !(shape.properties.name in mergedInto))
  .map(({ id, properties, type, arcs }) => ({ id, properties, type, arcs }))
  .sort((a, b) => a.properties.name.localeCompare(b.properties.name))

// Ids are official ISO country numbers. Kosovo doesn't have one, so it gets its unofficial code, XK.
// This must match Kosovo's id in src/countries/countries.json.
countries.find((country) => country.properties.name === 'Kosovo').id = 'XK'

// One entry per line keeps the file readable.
const onePerLine = (items) => items.map((item) => JSON.stringify(item)).join(',\n')

// "arcs" are the border lines. Countries refer to them by number, so neighbours share the same line.
writeFileSync(
  'public/world.json',
  `{
"type": "Topology",
"bbox": ${JSON.stringify(bbox)},
"transform": ${JSON.stringify(transform)},
"objects": { "countries": { "type": "GeometryCollection", "geometries": [
${onePerLine(countries)}
] } },
"arcs": [
${onePerLine(arcs)}
]
}
`,
)
