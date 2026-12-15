import { readFileSync, writeFileSync } from 'node:fs'
import polylabel from 'polylabel'
import { feature } from 'topojson-client'

// ---------- Source data ----------

const rawCountries = JSON.parse(readFileSync('src/countries/countries.raw.json', 'utf8'))
const worldMap = JSON.parse(readFileSync('public/world.json', 'utf8'))
const shapesGeojson = feature(worldMap, worldMap.objects.countries).features

// Natural Earth's list of cities, used for the capital positions.
const response = await fetch('https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_10m_populated_places_simple.geojson')
const cities = (await response.json()).features.map((city) => city.properties)

// Natural Earth's country list, used for how well known each country is.
const countriesResponse = await fetch('https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_10m_admin_0_countries.geojson')
const naturalEarthCountries = (await countriesResponse.json()).features.map((country) => country.properties)

// The World Bank's latest population figures.
const populationResponse = await fetch('https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400')
const [, populationRows] = await populationResponse.json()

// ---------- Shared helpers ----------

// The map needs longitude first.
const getPosition = (latitude, longitude) => [
  Number(longitude.toFixed(2)),
  Number(latitude.toFixed(2)),
]

// A country's separate pieces of land.
const getLand = (id) =>
  shapesGeojson
    .filter((shape) => shape.id === id)
    .flatMap(({ geometry }) => (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates))

// The smallest box around a piece of land, as [west, south, east, north].
const getBox = ([outline]) => {
  const longitudes = outline.map(([longitude]) => longitude)
  const latitudes = outline.map(([, latitude]) => latitude)
  return [Math.min(...longitudes), Math.min(...latitudes), Math.max(...longitudes), Math.max(...latitudes)]
}

const getSize = ([west, south, east, north]) => (east - west) * (north - south)

// ---------- Which countries, and their ids ----------

// The 197 countries are the UN members plus these four.
const extraCountries = ['Vatican City', 'Palestine', 'Taiwan', 'Kosovo']

const isTaughtCountry = ({ unMember, name }) => unMember || extraCountries.includes(name.common)

// Kosovo has no official ISO number. This must match its id in scripts/build-map.js.
const getId = ({ name, ccn3 }) => (name.common === 'Kosovo' ? 'XK' : ccn3)

// ---------- Other names ----------

// Other names the quiz accepts that the raw data does not have.
const extraNames = {
  'Cape Verde': ['Cabo Verde'],
  Czechia: ['Czech Republic'],
  'DR Congo': ['Democratic Republic of the Congo'],
  'Republic of the Congo': ['Republic of Congo'],
  Türkiye: ['Turkey'],
}

// Congo could be two countries, Island is too close to Ireland, and the last one is a nickname for Brunei.
const rejectedNames = ['Congo', 'Island', 'the Abode of Peace']

const isLatin = (name) => /^[\p{Script=Latin}\P{L}]+$/u.test(name)

// Two-letter codes are left out, except the two that people use as names.
const getOtherNames = ({ name, altSpellings }) => [
  ...altSpellings.filter(
    (other) =>
      other !== name.common &&
      (other.length > 2 || ['UK', 'US'].includes(other)) &&
      isLatin(other) &&
      !rejectedNames.includes(other),
  ),
  ...(extraNames[name.common] ?? []),
]

// ---------- Capitals ----------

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

const getCapital = (name, code) => {
  if (capitalPositions[name]) return { name, position: capitalPositions[name] }
  const city = cities.find(
    (city) => city.iso_a2 === code && [city.name, city.nameascii, city.namealt].includes(name),
  )
  return { name, position: getPosition(city.latitude, city.longitude) }
}

const getCapitals = ({ name, capital, cca2 }) =>
  (capitalNames[name.common] ?? capital).map((capitalName) => getCapital(capitalName, cca2))

// ---------- Continent ----------

// The raw data groups North and South America together as "Americas".
const getContinent = ({ region, subregion }) => {
  if (region !== 'Americas') return region
  return subregion === 'South America' ? 'South America' : 'North America'
}

// ---------- Bounds: the area the map zooms to ----------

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
  let boxes = getLand(id)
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

// ---------- Number position: where the quiz puts the number ----------

// Fiji crosses the edge of the map, so its number goes on its biggest island.
const customNumberPositions = { Fiji: [178, -17.8] }

// The point furthest from any border, in the biggest piece of land that the map zooms to.
const getNumberPosition = (id, [west, south, east, north]) => {
  const [mainLand] = getLand(id)
    .filter((land) => {
      const box = getBox(land)
      return box[0] < east && box[2] > west && box[1] < north && box[3] > south
    })
    .sort((a, b) => getSize(getBox(b)) - getSize(getBox(a)))
  const [longitude, latitude] = polylabel(mainLand, 0.01)
  return getPosition(latitude, longitude)
}

// ---------- Continent boxes: the area the continent dropdown pans to ----------

// Written as [west, south, east, north].
// Europe stops at the Urals, and Europe and North America leave out the Arctic islands. Oceania leaves out Samoa and Tonga, across the edge of the map.
const continentLimits = {
  Europe: [-180, -90, 60, 72],
  'North America': [-180, -90, 180, 72],
  Oceania: [110, -90, 180, 90],
}

const clipBox = (box, limits = [-180, -90, 180, 90]) => [
  Math.max(box[0], limits[0]),
  Math.max(box[1], limits[1]),
  Math.min(box[2], limits[2]),
  Math.min(box[3], limits[3]),
]

const getContinentBox = (name, countries, positions) =>
  countries
    .filter((country) => country.continent === name)
    .map((country) => clipBox(positions.find(({ id }) => id === country.id).bounds, continentLimits[name]))
    .filter(([west, south, east, north]) => west < east && south < north)
    .reduce(joinBoxes)

// ---------- Population ----------

// The World Bank has no figures for these.
const customPopulations = { Taiwan: 23_400_000, 'Vatican City': 800 }

// Kosovo has no official three-letter code. The World Bank uses XKX.
const getPopulation = ({ name, cca3 }) => {
  if (customPopulations[name.common]) return customPopulations[name.common]
  const code = name.common === 'Kosovo' ? 'XKX' : cca3
  return populationRows.find((row) => row.countryiso3code === code).value
}

// ---------- Known rank: 1 is the best-known country ----------

// Natural Earth's label rank says how prominent a country is on a map. Bigger populations break ties.
const getLabelRank = ({ code }) =>
  naturalEarthCountries.find((country) => [country.ISO_A2_EH, country.ISO_A2].includes(code)).LABELRANK

const addKnownRanks = (countries) => {
  const ranked = countries.toSorted(
    (a, b) => getLabelRank(a) - getLabelRank(b) || b.population - a.population,
  )
  return countries.map((country) => ({ ...country, knownRank: ranked.indexOf(country) + 1 }))
}

// ---------- Build the files ----------

const countries = addKnownRanks(
  rawCountries
    .filter(isTaughtCountry)
    .map((country) => ({
      id: getId(country),
      code: country.cca2,
      name: country.name.common,
      otherNames: getOtherNames(country),
      capitals: getCapitals(country),
      continent: getContinent(country),
      population: getPopulation(country),
    }))
    .sort((a, b) => a.name.localeCompare(b.name)),
)

const positions = countries.map(({ id, name }) => {
  const bounds = customBounds[name] ?? getBounds(id)
  const numberPosition = customNumberPositions[name] ?? getNumberPosition(id, bounds)
  return { id, bounds, numberPosition }
})

const continents = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'].map(
  (name) => ({ name, bounds: getContinentBox(name, countries, positions) }),
)

const writeOnePerLine = (path, items) => {
  const lines = items.map((item) => `  ${JSON.stringify(item)}`).join(',\n')
  writeFileSync(path, `[\n${lines}\n]\n`)
}

writeOnePerLine('src/countries/countries.json', countries)
writeOnePerLine('src/countries/countries-positions.json', positions)
writeOnePerLine('src/countries/continents.json', continents)
