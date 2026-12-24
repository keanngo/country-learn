import { isCorrect } from '../check-answer'
import { createQuizId, pickWeightedCountries, type Quiz } from '../quiz'
import type { Country } from '../../countries/countries'
import type { Marks } from '../../marks'

export type CountryByCountry = Quiz & {
  answers: string[]
  current: number
  results: boolean[] | null
}

const byLeftToRightThenTopDown = (a: Country, b: Country) =>
  a.numberPosition[0] - b.numberPosition[0] || b.numberPosition[1] - a.numberPosition[1]

const createCountryByCountryOf = (countries: Country[]): CountryByCountry => ({
  id: createQuizId(),
  countries: countries.toSorted(byLeftToRightThenTopDown),
  answers: Array(countries.length).fill(''),
  current: 0,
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
  current: 0,
  results: null,
})

export const submitCountryByCountry = (quiz: CountryByCountry): CountryByCountry => ({
  ...quiz,
  results: quiz.countries.map((country, index) => isCorrect(quiz.answers[index], country)),
})

export const getCountryByCountryClassName = (quiz: CountryByCountry, country: Country) => {
  const index = quiz.countries.indexOf(country)
  if (index === -1) return ''
  const isAnswered = !quiz.results && quiz.answers[index].trim() !== ''
  const result = quiz.results && (quiz.results[index] ? 'correct' : 'wrong')
  return `asked ${index === quiz.current ? 'current' : ''} ${isAnswered ? 'answered' : ''} ${result ?? ''}`
}
