import { LAST_STOP, type Filters } from '../country-filters'
import { POPULATION_STOPS } from '../settings'
import type { Country } from '../countries/countries'
import { QUIZ_TYPE_NAMES, type Quiz, type QuizType } from './quiz'
import { getStorage } from '../storage'

const STORAGE_KEY = 'quiz-history'

export type QuizRecord = {
  id: string
  finishedAt: string
  type: string
  filters: {
    continent: string
    region: string | null
    population: { min: number | null; max: number | null }
    bestKnown: number
  }
  numCountries: number
  retryIncorrectOfId: string | null
  right: string[]
  wrong: string[]
}

export const loadQuizHistory = (): QuizRecord[] => JSON.parse(getStorage().getItem(STORAGE_KEY) ?? '[]')

export const storeQuizHistory = (history: QuizRecord[]) => getStorage().setItem(STORAGE_KEY, JSON.stringify(history))

export const mergeQuizHistory = (history: QuizRecord[], imported: QuizRecord[]) => {
  if (!Array.isArray(imported)) throw new Error('Not a list of quizzes')
  const newQuizzes = imported.filter(({ id }) => !history.some((quiz) => quiz.id === id))
  return [...history, ...newQuizzes].toSorted((a, b) => b.finishedAt.localeCompare(a.finishedAt))
}

const toSortedNames = (countries: Country[]) => countries.map(({ name }) => name).toSorted()

export const toRecordFilters = (filters: Filters): QuizRecord['filters'] => {
  const [lowest, highest] = filters.population
  return {
    continent: filters.continent || 'World',
    region: filters.region || null,
    population: {
      min: lowest === 0 ? null : POPULATION_STOPS[lowest],
      max: highest === LAST_STOP ? null : POPULATION_STOPS[highest],
    },
    bestKnown: filters.bestKnownCount,
  }
}

export const createQuizRecord = (type: QuizType, filters: Filters, quiz: Quiz, right: Country[]): QuizRecord => ({
  id: quiz.id,
  finishedAt: new Date().toISOString(),
  type: QUIZ_TYPE_NAMES[type],
  filters: toRecordFilters(filters),
  numCountries: quiz.countries.length,
  retryIncorrectOfId: quiz.retryIncorrectOfId ?? null,
  right: toSortedNames(right),
  wrong: toSortedNames(quiz.countries.filter((country) => !right.includes(country))),
})
