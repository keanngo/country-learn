import type { Country } from '../countries/countries'
import { getMark, type Marks } from '../marks'
import { MARK_WEIGHTS } from '../settings'

const ID_LENGTH = 12
const ID_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz0123456789'

export type Quiz = {
  id: string
  countries: Country[]
  retryIncorrectOfId?: string
}

export const createQuizId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(ID_LENGTH)), (byte) => ID_CHARACTERS[byte % ID_CHARACTERS.length]).join('')

export const pickWeightedCountries = (from: Country[], size: number, marks: Marks) => {
  const pool = [...from]
  return Array.from({ length: size }, () => {
    const weights = pool.map((country) => MARK_WEIGHTS[getMark(marks, country)])
    let target = Math.random() * weights.reduce((total, weight) => total + weight, 0)
    const index = weights.findIndex((weight) => (target -= weight) < 0)
    return pool.splice(index, 1)[0]
  })
}
