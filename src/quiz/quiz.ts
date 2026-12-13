import { isCorrect } from './check-answer'
import { countries, type Country } from '../countries/countries'

const QUIZ_SIZE = 5
export const WHOLE_MAP = -1

export type Quiz = {
  countries: Country[]
  answers: string[]
  current: number
  results: boolean[] | null
}

const pickRandomCountries = () => {
  const pool = [...countries]
  return Array.from(
    { length: QUIZ_SIZE },
    () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
  )
}

export const createQuiz = (): Quiz => ({
  countries: pickRandomCountries(),
  answers: Array(QUIZ_SIZE).fill(''),
  current: WHOLE_MAP,
  results: null,
})

export const submitQuiz = (quiz: Quiz): Quiz => ({
  ...quiz,
  results: quiz.countries.map((country, index) => isCorrect(quiz.answers[index], country)),
})
