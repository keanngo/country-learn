import { writeFileSync } from 'node:fs'
import { feature, mergeArcs } from 'topojson-client'

// The 50m file is the medium-detail map. The smaller 110m file is missing 30 countries, such as Singapore.
const fetchMap = async (file) => {
  const response = await fetch(`https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/${file}`)
  return response.json()
}

const worldMap = await fetchMap('countries-50m.json')
const { bbox, transform, objects, arcs } = worldMap

// The map file draws these apart from the countries the UN counts them in.
const mergedInto = { Somaliland: 'Somalia', 'N. Cyprus': 'Cyprus' }

const shapes = objects.countries.geometries
for (const [part, whole] of Object.entries(mergedInto)) {
  const country = shapes.find((shape) => shape.properties.name === whole)
  const partShape = shapes.find((shape) => shape.properties.name === part)
  Object.assign(country, mergeArcs(worldMap, [country, partShape]))
}

// Tuvalu is missing from the 50m file, so its islands come from the high-detail 10m file.
const detailedMap = await fetchMap('countries-10m.json')
const tuvalu = feature(
  detailedMap,
  detailedMap.objects.countries.geometries.find((shape) => shape.properties.name === 'Tuvalu'),
)

// Map files store points as whole numbers, each one a step from the point before.
const toArc = (points) => {
  const { scale, translate } = transform
  const rounded = points.map((point) =>
    point.map((value, axis) => Math.round((value - translate[axis]) / scale[axis])),
  )
  return rounded.map(([x, y], i) => (i === 0 ? [x, y] : [x - rounded[i - 1][0], y - rounded[i - 1][1]]))
}

shapes.push({
  id: tuvalu.id,
  properties: tuvalu.properties,
  type: 'MultiPolygon',
  arcs: tuvalu.geometry.coordinates.map(([outline]) => [[arcs.push(toArc(outline)) - 1]]),
})

// Australia appears twice with the same id, because the Ashmore and Cartier Islands share its code.
const countries = shapes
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
