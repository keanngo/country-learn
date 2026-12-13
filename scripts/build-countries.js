import { readFileSync, writeFileSync } from 'node:fs'

const rawCountries = JSON.parse(readFileSync('src/data/countries.raw.json', 'utf8'))

// Natural Earth's list of cities, used for the capital positions.
const response = await fetch('https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_10m_populated_places_simple.geojson')
const cities = (await response.json()).features.map((city) => city.properties)

// The 197 countries are the UN members plus these four.
const extraCountries = ['Vatican City', 'Palestine', 'Taiwan', 'Kosovo']

// The raw data lists only one capital for these.
const capitalNames = {
  Bolivia: ['Sucre', 'La Paz'],
  Eswatini: ['Mbabane', 'Lobamba'],
  'Sri Lanka': ['Sri Jayawardenepura Kotte', 'Colombo'],
}

// The city list is missing these, spells them differently, or has two with the same name.
const capitalPositions = {
  'Andorra la Vella': [1.52, 42.51],
  Bogotá: [-74.09, 4.6],
  'City of San Marino': [12.44, 43.94],
  Copenhagen: [12.56, 55.68],
  Ngerulmud: [134.62, 7.5],
  Niamey: [2.11, 13.52],
  'Port of Spain': [-61.52, 10.65],
  Pristina: [21.17, 42.67],
  "Sana'a": [44.2, 15.36],
  'South Tarawa': [173.02, 1.34],
  "St. George's": [-61.74, 12.05],
  'Ulan Bator': [106.91, 47.92],
  Yaren: [166.92, -0.55],
}

// The raw positions for these are in open sea, so they are moved to the largest island.
const positions = {
  Bahamas: [-78.04, 24.7],
  'Cape Verde': [-23.64, 15.08],
  Fiji: [177.97, -17.82],
  Maldives: [73.5, 4.2],
  'Marshall Islands': [171.19, 7.11],
  'São Tomé and Príncipe': [6.61, 0.24],
  Seychelles: [55.48, -4.66],
  Tonga: [-175.22, -21.17],
  'Trinidad and Tobago': [-61.29, 10.42],
  Tuvalu: [179.2, -8.53],
  Vanuatu: [166.85, -15.23],
}

// The raw data groups North and South America together as "Americas".
const getContinent = ({ region, subregion }) => {
  if (region !== 'Americas') return region
  return subregion === 'South America' ? 'South America' : 'North America'
}

// The map needs longitude first.
const getPosition = (latitude, longitude) => [
  Number(longitude.toFixed(2)),
  Number(latitude.toFixed(2)),
]

const getCapital = (name, code) => {
  if (capitalPositions[name]) return { name, position: capitalPositions[name] }
  const city = cities.find(
    (city) => city.iso_a2 === code && [city.name, city.nameascii, city.namealt].includes(name),
  )
  return { name, position: getPosition(city.latitude, city.longitude) }
}

const countries = rawCountries
  .filter((country) => country.unMember || extraCountries.includes(country.name.common))
  .map((country) => {
    const name = country.name.common
    // Kosovo has no official ISO number. This must match its id in scripts/build-map.js.
    const id = name === 'Kosovo' ? 'XK' : country.ccn3
    return {
      id,
      code: country.cca2,
      name,
      capitals: (capitalNames[name] ?? country.capital).map((capital) => getCapital(capital, country.cca2)),
      continent: getContinent(country),
      position: positions[name] ?? getPosition(...country.latlng),
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

const onePerLine = countries.map((country) => `  ${JSON.stringify(country)}`).join(',\n')

writeFileSync('src/data/countries.json', `[\n${onePerLine}\n]\n`)
