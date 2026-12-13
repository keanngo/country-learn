import data from './data/countries.json'

export type Country = {
  id: string
  code: string
  name: string
  capital: string[]
  continent: string
  position: [number, number]
  dot?: boolean
}

export const countries = data as Country[]
export const countriesById = new Map(countries.map((country) => [country.id, country]))
