import type { Country } from '../countries/countries'

const ID_LENGTH = 12
const ID_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz0123456789'

export type Quiz = {
  id: string
  countries: Country[]
  retryIncorrectOfId?: string
}

export const createQuizId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(ID_LENGTH)), (byte) => ID_CHARACTERS[byte % ID_CHARACTERS.length]).join('')
