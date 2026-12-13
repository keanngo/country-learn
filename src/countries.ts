import data from './data/countries.json'

export type Country = {
  id: string
  code: string
  name: string
  capitals: { name: string; position: [number, number] }[]
  continent: string
  bounds: [west: number, south: number, east: number, north: number]
}

export const countries = data as Country[]
export const countriesById = new Map(countries.map((country) => [country.id, country]))
