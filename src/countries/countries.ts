import data from './countries.json'
import positions from './countries-positions.json'
import continentData from './continents.json'

export type Box = [west: number, south: number, east: number, north: number]

export type Continent = 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania'

export type Country = {
  id: string
  code: string
  name: string
  otherNames: string[]
  capitals: { name: string; position: [number, number] }[]
  continent: Continent
  population: number
  knownRank: number
  bounds: Box
  numberPosition: [number, number]
}

const positionsById = new Map(positions.map((position) => [position.id, position]))

export const countries = data.map((country) => ({
  ...country,
  ...positionsById.get(country.id),
})) as Country[]
export const countriesById = new Map(countries.map((country) => [country.id, country]))

export const continents = continentData as { name: Continent; bounds: Box }[]
