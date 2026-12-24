import data from './countries.json'
import positions from './countries-positions.json'
import continentData from './continents.json'
import regionData from './regions.json'
import translationData from './translations.json'

export type Box = [west: number, south: number, east: number, north: number]

export type Continent = 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania'

export type Region =
  | 'Eastern Africa'
  | 'Middle Africa'
  | 'Northern Africa'
  | 'Southern Africa'
  | 'Western Africa'
  | 'Central Asia'
  | 'Eastern Asia'
  | 'South-Eastern Asia'
  | 'Southern Asia'
  | 'Western Asia'
  | 'Eastern Europe'
  | 'Northern Europe'
  | 'Southern Europe'
  | 'Western Europe'
  | 'Caribbean'
  | 'Central America'
  | 'Northern America'
  | 'South America'
  | 'Australia and New Zealand'
  | 'Melanesia'
  | 'Micronesia'
  | 'Polynesia'

export type Country = {
  id: string
  code: string
  name: string
  otherNames: string[]
  capitals: { name: string; position: [number, number] }[]
  continent: Continent
  region: Region
  population: number
  knownRank: number
  bounds: Box
  numberPosition: [number, number]
  mainLand: Box
}

const positionsById = new Map(positions.map((position) => [position.id, position]))

export const countries = data.map((country) => ({
  ...country,
  ...positionsById.get(country.id),
})) as Country[]
export const countriesById = new Map(countries.map((country) => [country.id, country]))

export const continents = continentData as { name: Continent; bounds: Box }[]
export type Area = Continent | ''
export const areas: Area[] = ['', ...continents.map(({ name }) => name)]
export const getCountriesIn = (area: Area) => countries.filter(({ continent }) => area === '' || continent === area)

export const regions = regionData as { name: Region; continent: Continent; bounds: Box }[]

export type NameKind = keyof typeof translationData
export const translations = translationData as Record<NameKind, Record<string, { 'zh-CN': string }>>
