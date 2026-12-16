import { isCorrect } from './check-answer'
import type { Country } from '../countries/countries'

export const DEFAULT_QUIZ_SIZE = 5
export const WHOLE_MAP = -1

export type Quiz = {
  countries: Country[]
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

export const createQuiz = (from: Country[], size: number): Quiz => ({
  countries: pickRandomCountries(from, size),
  answers: Array(size).fill(''),
  current: WHOLE_MAP,
  results: null,
})

export const retryQuiz = (quiz: Quiz): Quiz => ({
  ...quiz,
  answers: Array(quiz.countries.length).fill(''),
  current: WHOLE_MAP,
  results: null,
})

export const submitQuiz = (quiz: Quiz): Quiz => ({
  ...quiz,
  results: quiz.countries.map((country, index) => isCorrect(quiz.answers[index], country)),
})
