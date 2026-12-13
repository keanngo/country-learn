import countriesData from './data/countries.json'
import territoriesData from './data/territories.json'

export type Place = {
  id: string
  code?: string
  name: string
  capital: string[]
}

export type Country = Place & {
  continent: string
  position: [number, number]
  dot?: boolean
}

export const countries = countriesData as Country[]
const territories: Place[] = territoriesData
export const placesById = new Map(
  [...countries, ...territories].map((place) => [place.id, place]),
)
