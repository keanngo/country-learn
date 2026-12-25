import type { Filters } from '../country-filters'
import { toRecordFilters, type QuizRecord } from './quiz-history'
import { getStorage } from '../storage'

const STORAGE_KEY = 'quiz-bests'

type RecordFilters = QuizRecord['filters']

type BestRecord = { type: string; filters: RecordFilters; best: number; quizId: string }

export type Bests = BestRecord[]

export const loadBests = (): Bests => JSON.parse(getStorage().getItem(STORAGE_KEY) ?? '[]')

export const storeBests = (bests: Bests) => getStorage().setItem(STORAGE_KEY, JSON.stringify(bests))

export const clearBests = () => getStorage().removeItem(STORAGE_KEY)

const isSameFilters = (a: RecordFilters, b: RecordFilters) =>
  a.continent === b.continent &&
  a.region === b.region &&
  a.population.min === b.population.min &&
  a.population.max === b.population.max &&
  a.bestKnown === b.bestKnown

const isSameQuiz = (a: BestRecord, type: string, filters: RecordFilters) => a.type === type && isSameFilters(a.filters, filters)

const findBest = (bests: Bests, type: string, filters: RecordFilters) =>
  bests.find((entry) => isSameQuiz(entry, type, filters))?.best

export const getBest = (bests: Bests, type: string, filters: Filters) => findBest(bests, type, toRecordFilters(filters))

const withBest = (bests: Bests, record: BestRecord): Bests => [
  ...bests.filter((entry) => !isSameQuiz(entry, record.type, record.filters)),
  record,
]

export const setBest = (bests: Bests, type: string, filters: Filters, best: number, quizId: string) =>
  withBest(bests, { type, filters: toRecordFilters(filters), best, quizId })

export const mergeBests = (bests: Bests, imported: Bests) => {
  if (!Array.isArray(imported)) throw new Error('Not a list of bests')
  return imported.reduce(
    (merged, record) => (record.best > (findBest(merged, record.type, record.filters) ?? 0) ? withBest(merged, record) : merged),
    bests,
  )
}
