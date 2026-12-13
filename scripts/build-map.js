import { writeFileSync } from 'node:fs'

// The 50m file is the medium-detail map. The smaller 110m file is missing 30 countries, such as Singapore.
// Tuvalu is missing from the 50m file too, so the app shows it only as a dot.
const response = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json')
const { bbox, transform, objects, arcs } = await response.json()

// Australia appears twice with the same id, because the Ashmore and Cartier Islands share its code.
const countries = objects.countries.geometries
  .map(({ id, properties, type, arcs }) => ({ id, properties, type, arcs }))
  .sort((a, b) => a.properties.name.localeCompare(b.properties.name))

// Ids are official ISO country numbers. Kosovo doesn't have one, so it gets its unofficial code, XK.
// This must match Kosovo's id in src/data/countries.json.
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
