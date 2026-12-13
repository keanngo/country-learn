import { readFileSync, writeFileSync } from 'node:fs'

const rawCountries = JSON.parse(readFileSync('src/data/countries.raw.json', 'utf8'))

// The 197 countries are the UN members plus these four.
const extraCountries = ['Vatican City', 'Palestine', 'Taiwan', 'Kosovo']

// The raw data lists only one capital for these.
const capitals = {
  Bolivia: ['Sucre', 'La Paz'],
  Eswatini: ['Mbabane', 'Lobamba'],
  'Sri Lanka': ['Sri Jayawardenepura Kotte', 'Colombo'],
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
  Vanuatu: [166.85, -15.23],
}

// Countries too small to see on the world map get a dot.
const dots = [
  'Andorra', 'Antigua and Barbuda', 'Bahamas', 'Bahrain', 'Barbados', 'Brunei', 'Cape Verde',
  'Comoros', 'Cyprus', 'Dominica', 'Fiji', 'Gambia', 'Grenada', 'Jamaica', 'Kiribati', 'Kosovo',
  'Lebanon', 'Liechtenstein', 'Luxembourg', 'Maldives', 'Malta', 'Marshall Islands', 'Mauritius',
  'Micronesia', 'Monaco', 'Montenegro', 'Nauru', 'Palau', 'Palestine', 'Qatar',
  'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa',
  'San Marino', 'São Tomé and Príncipe', 'Seychelles', 'Singapore', 'Solomon Islands',
  'Timor-Leste', 'Tonga', 'Trinidad and Tobago', 'Tuvalu', 'Vanuatu', 'Vatican City',
]

// The raw data groups North and South America together as "Americas".
const getContinent = ({ region, subregion }) => {
  if (region !== 'Americas') return region
  return subregion === 'South America' ? 'South America' : 'North America'
}

// The raw data stores latitude first, but the map needs longitude first.
const getPosition = ([latitude, longitude]) => [
  Number(longitude.toFixed(2)),
  Number(latitude.toFixed(2)),
]

const countries = rawCountries
  .filter((country) => country.unMember || extraCountries.includes(country.name.common))
  .map((country) => {
    const name = country.name.common
    return {
      // Kosovo has no official ISO number. This must match its id in scripts/build-map.js.
      id: name === 'Kosovo' ? 'XK' : country.ccn3,
      code: country.cca2,
      name,
      capital: capitals[name] ?? country.capital,
      continent: getContinent(country),
      position: positions[name] ?? getPosition(country.latlng),
      ...(dots.includes(name) && { dot: true }),
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

const onePerLine = countries.map((country) => `  ${JSON.stringify(country)}`).join(',\n')

writeFileSync('src/data/countries.json', `[\n${onePerLine}\n]\n`)
