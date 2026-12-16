import { LAST_STOP, POPULATION_STOPS, type Filters } from '../country-filters'
import type { Country } from '../countries/countries'

const STORAGE_KEY = 'quiz-history'
const ID_LENGTH = 12
const ID_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz0123456789'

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
  right: string[]
  wrong: string[]
}

export const loadQuizHistory = (): QuizRecord[] => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')

const storeQuizHistory = (history: QuizRecord[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(history))

export const clearQuizHistory = () => localStorage.removeItem(STORAGE_KEY)

export const addToQuizHistory = (imported: QuizRecord[]) => {
  if (!Array.isArray(imported)) throw new Error('Not a list of quizzes')
  const history = loadQuizHistory()
  const newQuizzes = imported.filter(({ id }) => !history.some((quiz) => quiz.id === id))
  const merged = [...history, ...newQuizzes].toSorted((a, b) => b.finishedAt.localeCompare(a.finishedAt))
  storeQuizHistory(merged)
  return merged
}

const createId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(ID_LENGTH)), (byte) => ID_CHARACTERS[byte % ID_CHARACTERS.length]).join('')

const toSortedNames = (countries: Country[]) => countries.map(({ name }) => name).toSorted()

export const saveQuiz = (type: string, filters: Filters, asked: Country[], right: Country[]) => {
  const [lowest, highest] = filters.population
  const record: QuizRecord = {
    id: createId(),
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
  storeQuizHistory([record, ...loadQuizHistory()])
}
