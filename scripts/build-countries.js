import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'

const rawCountries = JSON.parse(readFileSync('src/data/countries.raw.json', 'utf8'))
const worldMap = JSON.parse(readFileSync('public/world.json', 'utf8'))
const shapesGeojson = feature(worldMap, worldMap.objects.countries).features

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

// Written as [west, south, east, north].
// Russia and Fiji cross the edge of the map, Kiribati is spread over the Pacific, and Malaysia has two far-apart halves.
// The United States includes Alaska.
const customBounds = {
  Fiji: [176.8, -19.2, 180, -16.1],
  Kiribati: [172.8, -2.7, 177, 3.4],
  Malaysia: [99.6, 0.8, 119.3, 7.4],
  Russia: [27.3, 41.2, 180, 77.7],
  'United States': [-168.1, 24.5, -67, 71.4],
}

// Islands further than this from the main land are left out, such as Hawaii. In degrees.
const MAX_GAP = 3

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

const getBox = ([outline]) => {
  const longitudes = outline.map(([longitude]) => longitude)
  const latitudes = outline.map(([, latitude]) => latitude)
  return [Math.min(...longitudes), Math.min(...latitudes), Math.max(...longitudes), Math.max(...latitudes)]
}

const getSize = ([west, south, east, north]) => (east - west) * (north - south)

const isNear = (a, b) =>
  Math.max(a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3]) <= MAX_GAP

const joinBoxes = (a, b) => [
  Math.min(a[0], b[0]),
  Math.min(a[1], b[1]),
  Math.max(a[2], b[2]),
  Math.max(a[3], b[3]),
]

// Starts from the biggest piece of land, then keeps adding land near it.
const getBounds = (id) => {
  let boxes = shapesGeojson
    .filter((shape) => shape.id === id)
    .flatMap(({ geometry }) => (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates))
    .map(getBox)
    .sort((a, b) => getSize(b) - getSize(a))
  let bounds = boxes.shift()
  while (boxes.some((box) => isNear(bounds, box))) {
    const nearBoxes = boxes.filter((box) => isNear(bounds, box))
    boxes = boxes.filter((box) => !nearBoxes.includes(box))
    bounds = nearBoxes.reduce(joinBoxes, bounds)
  }
  return bounds.map((value) => Number(value.toFixed(2)))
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
      bounds: customBounds[name] ?? getBounds(id),
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

const onePerLine = countries.map((country) => `  ${JSON.stringify(country)}`).join(',\n')

writeFileSync('src/data/countries.json', `[\n${onePerLine}\n]\n`)
