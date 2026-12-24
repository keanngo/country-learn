import { readFileSync, writeFileSync } from 'node:fs'
import polylabel from 'polylabel'
import { feature } from 'topojson-client'

// ---------- Source data ----------

const rawCountries = JSON.parse(readFileSync('src/countries/countries.raw.json', 'utf8'))
const worldMap = JSON.parse(readFileSync('public/world.json', 'utf8'))
const shapesGeojson = feature(worldMap, worldMap.objects.countries).features

// Natural Earth's list of cities, used for the capital positions and their Chinese names.
const response = await fetch('https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_10m_populated_places.geojson')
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

// ---------- Chinese names ----------

// Country, continent and region names in Simplified Chinese, from the Unicode CLDR data built into Node.
const chineseNames = new Intl.DisplayNames('zh-CN', { type: 'region', style: 'short' })

// The UN M49 code of each continent and region.
const areaCodes = {
  Africa: '002',
  Asia: '142',
  Europe: '150',
  'North America': '003',
  'South America': '005',
  Oceania: '009',
  'Eastern Africa': '014',
  'Middle Africa': '017',
  'Northern Africa': '015',
  'Southern Africa': '018',
  'Western Africa': '011',
  'Central Asia': '143',
  'Eastern Asia': '030',
  'South-Eastern Asia': '035',
  'Southern Asia': '034',
  'Western Asia': '145',
  'Eastern Europe': '151',
  'Northern Europe': '154',
  'Southern Europe': '039',
  'Western Europe': '155',
  Caribbean: '029',
  'Central America': '013',
  'Northern America': '021',
  Melanesia: '054',
  Micronesia: '057',
  Polynesia: '061',
}

// CLDR calls Australia and New Zealand "Australasia", so that one is the two country names.
const getAreaChineseName = (name) =>
  name === 'Australia and New Zealand' ? '澳大利亚和新西兰' : chineseNames.of(areaCodes[name])

// The city list is missing these, or its name is not the one used in mainland China.
// From the country pages of China's foreign ministry, https://www.mfa.gov.cn/web/gjhdq_676201/
const foreignMinistryCapitalNames = {
  'Andorra la Vella': '安道尔城',
  Astana: '阿斯塔纳',
  Banjul: '班珠尔',
  Belmopan: '贝尔莫潘',
  Bogotá: '波哥大',
  'City of San Marino': '圣马力诺',
  Copenhagen: '哥本哈根',
  Djibouti: '吉布提市',
  Gaborone: '哈博罗内',
  'Guatemala City': '危地马拉城',
  Kigali: '基加利',
  Kingston: '金斯敦',
  Kingstown: '金斯顿',
  Managua: '马那瓜',
  Mbabane: '姆巴巴内',
  Mogadishu: '摩加迪沙',
  Moroni: '莫罗尼',
  Naypyidaw: '内比都',
  Niamey: '尼亚美',
  'Port Moresby': '莫尔斯比港',
  'Port of Spain': '西班牙港',
  Praia: '普拉亚',
  Riyadh: '利雅得',
  'San José': '圣何塞',
  "Sana'a": '萨那',
  'Santo Domingo': '圣多明各',
  "St. George's": '圣乔治',
  'Ulan Bator': '乌兰巴托',
  Vaduz: '瓦杜兹',
  Victoria: '维多利亚',
  Yaren: '亚伦区',
}

// Not on the foreign ministry's pages. From the titles of Chinese Wikipedia, https://zh.wikipedia.org
const wikipediaCapitalNames = {
  Ngerulmud: '恩吉鲁穆德',
  Pristina: '普里什蒂纳',
  'South Tarawa': '南塔拉瓦',
}

const capitalChineseNames = { ...foreignMinistryCapitalNames, ...wikipediaCapitalNames }

// ---------- Other names ----------

// Other names the quiz accepts that the raw data does not have.
const extraNames = {
  'Cape Verde': ['Cabo Verde'],
  Czechia: ['Czech Republic'],
  'DR Congo': ['Democratic Republic of the Congo'],
  'Republic of the Congo': ['Republic of Congo'],
  Türkiye: ['Turkey'],
  'Bosnia and Herzegovina': ['波黑'],
  'Central African Republic': ['中非'],
  'Dominican Republic': ['多米尼加'],
  'United Arab Emirates': ['阿联酋'],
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

const findCity = (name, code) =>
  cities.find((city) => city.ISO_A2 === code && [city.NAME, city.NAMEASCII, city.NAMEALT].includes(name))

const getCapital = (name, code) => {
  if (capitalPositions[name]) return { name, position: capitalPositions[name] }
  const city = findCity(name, code)
  return { name, position: getPosition(city.LATITUDE, city.LONGITUDE) }
}

const getCapitalChineseName = (name, code) => capitalChineseNames[name] ?? findCity(name, code).NAME_ZH

const getCapitals = ({ name, capital, cca2 }) =>
  (capitalNames[name.common] ?? capital).map((capitalName) => getCapital(capitalName, cca2))

// ---------- Continent ----------

// The raw data groups North and South America together as "Americas".
const getContinent = ({ region, subregion }) => {
  if (region !== 'Americas') return region
  return subregion === 'South America' ? 'South America' : 'North America'
}

// ---------- Region ----------

// Regions follow UN M49. These countries are in a different region in the raw data.
const customRegions = {
  Albania: 'Southern Europe',
  Austria: 'Western Europe',
  'Bosnia and Herzegovina': 'Southern Europe',
  Bulgaria: 'Eastern Europe',
  Canada: 'Northern America',
  Croatia: 'Southern Europe',
  Cyprus: 'Western Asia',
  Czechia: 'Eastern Europe',
  Hungary: 'Eastern Europe',
  Kosovo: 'Southern Europe',
  Mexico: 'Central America',
  Montenegro: 'Southern Europe',
  'North Macedonia': 'Southern Europe',
  Poland: 'Eastern Europe',
  Romania: 'Eastern Europe',
  Serbia: 'Southern Europe',
  Slovakia: 'Eastern Europe',
  Slovenia: 'Southern Europe',
  'South Sudan': 'Eastern Africa',
  'United States': 'Northern America',
}

const getRegion = ({ name, subregion }) => customRegions[name.common] ?? subregion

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
// Russia's sits lower, to clear the Europe area progress card.
const customNumberPositions = { Fiji: [178, -17.8], Russia: [43.01, 55.67] }

// The biggest piece of land that the map zooms to.
const getMainLand = (id, [west, south, east, north]) =>
  getLand(id)
    .filter((land) => {
      const box = getBox(land)
      return box[0] < east && box[2] > west && box[1] < north && box[3] > south
    })
    .sort((a, b) => getSize(getBox(b)) - getSize(getBox(a)))[0]

// The point in the main land furthest from any border.
const getNumberPosition = (mainLand) => {
  const [longitude, latitude] = polylabel(mainLand, 0.01)
  return getPosition(latitude, longitude)
}

// ---------- Continent and region boxes: the area the dropdowns pan to ----------

// Written as [west, south, east, north].
// Europe stops at the Urals, and Europe and North America leave out the Arctic islands. Oceania leaves out Samoa and Tonga, across the edge of the map.
const continentLimits = {
  Europe: [-180, -90, 60, 72],
  'North America': [-180, -90, 180, 72],
  Oceania: [110, -90, 180, 90],
}

// Eastern Europe stops at the Urals, and Northern Europe and Northern America leave out the Arctic islands. Polynesia leaves out Tuvalu, across the edge of the map.
const regionLimits = {
  'Eastern Europe': [-180, -90, 60, 72],
  'Northern Europe': [-180, -90, 180, 72],
  'Northern America': [-180, -90, 180, 72],
  Polynesia: [-180, -90, -170, 90],
}

const clipBox = (box, limits = [-180, -90, 180, 90]) => [
  Math.max(box[0], limits[0]),
  Math.max(box[1], limits[1]),
  Math.min(box[2], limits[2]),
  Math.min(box[3], limits[3]),
]

const getAreaBox = (areaCountries, positions, limits) =>
  areaCountries
    .map((country) => clipBox(positions.find(({ id }) => id === country.id).bounds, limits))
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
      region: getRegion(country),
      population: getPopulation(country),
    }))
    .sort((a, b) => a.name.localeCompare(b.name)),
)

const positions = countries.map(({ id, name }) => {
  const bounds = customBounds[name] ?? getBounds(id)
  const mainLand = getMainLand(id, bounds)
  const numberPosition = customNumberPositions[name] ?? getNumberPosition(mainLand)
  return { id, bounds, numberPosition, mainLand: getBox(mainLand).map((value) => Number(value.toFixed(3))) }
})

const continentNames = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania']

const continents = continentNames.map((name) => ({
  name,
  bounds: getAreaBox(
    countries.filter((country) => country.continent === name),
    positions,
    continentLimits[name],
  ),
}))

// A region is listed under the continent most of its countries are in. Cyprus is in Europe but in Western Asia.
const getMainContinent = (regionCountries) =>
  continentNames.toSorted(
    (a, b) =>
      regionCountries.filter((country) => country.continent === b).length -
      regionCountries.filter((country) => country.continent === a).length,
  )[0]

const regions = [...new Set(countries.map((country) => country.region))]
  .map((name) => {
    const regionCountries = countries.filter((country) => country.region === name)
    return {
      name,
      continent: getMainContinent(regionCountries),
      bounds: getAreaBox(regionCountries, positions, regionLimits[name]),
    }
  })
  .sort(
    (a, b) =>
      continentNames.indexOf(a.continent) - continentNames.indexOf(b.continent) || a.name.localeCompare(b.name),
  )

// Every name in the other languages, by kind, then English name, then language.
const translate = (items, getChineseName) =>
  Object.fromEntries(items.map((item) => [item.name, { 'zh-CN': getChineseName(item) }]))

const translations = {
  countries: translate(countries, ({ code }) => chineseNames.of(code)),
  capitals: Object.assign(
    {},
    ...countries.map(({ code, capitals }) => translate(capitals, ({ name }) => getCapitalChineseName(name, code))),
  ),
  continents: translate(continents, ({ name }) => getAreaChineseName(name)),
  regions: translate(regions, ({ name }) => getAreaChineseName(name)),
}

const writeOnePerLine = (path, items) => {
  const lines = items.map((item) => `  ${JSON.stringify(item)}`).join(',\n')
  writeFileSync(path, `[\n${lines}\n]\n`)
}

writeOnePerLine('src/countries/countries.json', countries)
writeOnePerLine('src/countries/countries-positions.json', positions)
writeOnePerLine('src/countries/continents.json', continents)
writeOnePerLine('src/countries/regions.json', regions)
writeFileSync('src/countries/translations.json', `${JSON.stringify(translations, null, 2)}\n`)
