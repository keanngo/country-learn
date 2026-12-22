import { isCorrect } from './check-answer'
import { createQuizId, type Quiz } from './quiz'
import type { Country } from '../countries/countries'
import { getMark, type Marks } from '../marks'
import { MARK_WEIGHTS } from '../settings'

export const WHOLE_MAP = -1

export type CountryByCountry = Quiz & {
  answers: string[]
  current: number
  results: boolean[] | null
}

const pickWeightedCountries = (from: Country[], size: number, marks: Marks) => {
  const pool = [...from]
  return Array.from({ length: size }, () => {
    const weights = pool.map((country) => MARK_WEIGHTS[getMark(marks, country)])
    let target = Math.random() * weights.reduce((total, weight) => total + weight, 0)
    const index = weights.findIndex((weight) => (target -= weight) < 0)
    return pool.splice(index, 1)[0]
  })
}

const byLeftToRightThenTopDown = (a: Country, b: Country) =>
  a.numberPosition[0] - b.numberPosition[0] || b.numberPosition[1] - a.numberPosition[1]

const createCountryByCountryOf = (countries: Country[]): CountryByCountry => ({
  id: createQuizId(),
  countries: countries.toSorted(byLeftToRightThenTopDown),
  answers: Array(countries.length).fill(''),
  current: WHOLE_MAP,
  results: null,
})

export const createCountryByCountry = (from: Country[], size: number, marks: Marks) =>
  createCountryByCountryOf(pickWeightedCountries(from, size, marks))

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
