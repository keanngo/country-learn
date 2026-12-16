import { LAST_STOP, POPULATION_STOPS, type Filters } from '../country-filters'
import type { Country } from '../countries/countries'

const STORAGE_KEY = 'quiz-history'

export type QuizRecord = {
  id: number
  finishedAt: string
  type: string
  filters: {
    continent: string
    region: string | null
    population: { min: number | null; max: number | null }
    bestKnown: number
  }
  numCountries: number
  right: string[]
  wrong: string[]
}

export const loadQuizHistory = (): QuizRecord[] => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')

export const clearQuizHistory = () => localStorage.removeItem(STORAGE_KEY)

const toSortedNames = (countries: Country[]) => countries.map(({ name }) => name).toSorted()

export const saveQuiz = (type: string, filters: Filters, asked: Country[], right: Country[]) => {
  const history = loadQuizHistory()
  const [lowest, highest] = filters.population
  const record: QuizRecord = {
    id: (history[0]?.id ?? 0) + 1,
    finishedAt: new Date().toISOString(),
    type,
    filters: {
      continent: filters.continent || 'World',
      region: filters.region || null,
      population: {
        min: lowest === 0 ? null : POPULATION_STOPS[lowest],
        max: highest === LAST_STOP ? null : POPULATION_STOPS[highest],
      },
      bestKnown: filters.bestKnownCount,
    },
    numCountries: asked.length,
    right: toSortedNames(right),
    wrong: toSortedNames(asked.filter((country) => !right.includes(country))),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...history]))
}
