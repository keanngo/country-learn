import { getCountriesIn, type Area, type Country } from './countries/countries'
import { getStorage } from './storage'

const STORAGE_KEY = 'country-marks'

export const Mark = {
  Prioritise: 'prioritise',
  Learnt: 'learnt',
  Normal: 'normal',
} as const

export type Mark = (typeof Mark)[keyof typeof Mark]

// correctInQuiz lists the quizzes the country was correct in since its mark last changed or its last miss.
export type MarkProgress = { mark: Mark; correctInQuiz: string[] }

export type MarkEntry = MarkProgress & { updatedAt: string }

export type Marks = Record<string, MarkEntry>

type OldMarkEntry = { mark: 'none' | 'prioritise' | 'learnt'; markedAt: string }

export const MARK_COLORS = {
  [Mark.Prioritise]: 'red',
  [Mark.Learnt]: 'green',
  [Mark.Normal]: 'land',
} as const

const NOT_STARTED: MarkProgress = { mark: Mark.Normal, correctInQuiz: [] }

const convertOldEntry = (entry: MarkEntry | OldMarkEntry): MarkEntry =>
  'markedAt' in entry
    ? { mark: entry.mark === 'none' ? Mark.Normal : entry.mark, correctInQuiz: [], updatedAt: entry.markedAt }
    : entry

const convertOldMarks = (marks: Record<string, MarkEntry | OldMarkEntry>): Marks =>
  Object.fromEntries(Object.entries(marks).map(([name, entry]) => [name, convertOldEntry(entry)]))

export const loadMarks = (): Marks => convertOldMarks(JSON.parse(getStorage().getItem(STORAGE_KEY) ?? '{}'))

export const storeMarks = (marks: Marks) => getStorage().setItem(STORAGE_KEY, JSON.stringify(marks))

export const clearMarks = () => getStorage().removeItem(STORAGE_KEY)

export const getMarkProgress = (marks: Marks, country: Country): MarkProgress => marks[country.name] ?? NOT_STARTED

export const getMark = (marks: Marks, country: Country) => getMarkProgress(marks, country).mark

export const countLearnt = (marks: Marks, area: Area) =>
  getCountriesIn(area).filter((country) => getMark(marks, country) === Mark.Learnt).length

export const setMarkProgress = (marks: Marks, country: Country, { mark, correctInQuiz }: MarkProgress): Marks => ({
  ...marks,
  [country.name]: { mark, correctInQuiz, updatedAt: new Date().toISOString() },
})

export const restoreMark = (marks: Marks, country: Country, entry: MarkEntry | undefined): Marks => {
  const { [country.name]: _, ...others } = marks
  return entry ? { ...others, [country.name]: entry } : others
}

export const prioritise = (marks: Marks, country: Country) =>
  setMarkProgress(marks, country, { mark: Mark.Prioritise, correctInQuiz: [] })

export const mergeMarks = (marks: Marks, imported: Marks): Marks => {
  const merged = { ...marks }
  for (const [name, entry] of Object.entries(convertOldMarks(imported))) {
    if (!merged[name] || entry.updatedAt > merged[name].updatedAt) merged[name] = entry
  }
  return merged
}
