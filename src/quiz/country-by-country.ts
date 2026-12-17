import { isCorrect } from './check-answer'
import { createQuizId, type Quiz } from './quiz'
import type { Country } from '../countries/countries'

export const DEFAULT_QUIZ_SIZE = 5
export const WHOLE_MAP = -1

export type CountryByCountry = Quiz & {
  answers: string[]
  current: number
  results: boolean[] | null
}

const pickRandomCountries = (from: Country[], size: number) => {
  const pool = [...from]
  return Array.from(
    { length: size },
    () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
  )
}

const createCountryByCountryOf = (countries: Country[]): CountryByCountry => ({
  id: createQuizId(),
  countries,
  answers: Array(countries.length).fill(''),
  current: WHOLE_MAP,
  results: null,
})

export const createCountryByCountry = (from: Country[], size: number) => createCountryByCountryOf(pickRandomCountries(from, size))

export const getIncorrect = (quiz: CountryByCountry) => quiz.countries.filter((_, index) => !quiz.results![index])

export const createCountryByCountryRetryIncorrect = (quiz: CountryByCountry): CountryByCountry => ({
  ...createCountryByCountryOf(getIncorrect(quiz)),
  retryIncorrectOfId: quiz.id,
})

export const retryCountryByCountry = (quiz: CountryByCountry): CountryByCountry => ({
  ...quiz,
  id: createQuizId(),
  answers: Array(quiz.countries.length).fill(''),
  current: WHOLE_MAP,
  results: null,
})

export const submitCountryByCountry = (quiz: CountryByCountry): CountryByCountry => ({
  ...quiz,
  results: quiz.countries.map((country, index) => isCorrect(quiz.answers[index], country)),
})
