import type { Country } from './countries/countries'

const STORAGE_KEY = 'country-marks'

export const Mark = {
  None: 'none',
  Prioritise: 'prioritise',
  Learnt: 'learnt',
} as const

export type Mark = (typeof Mark)[keyof typeof Mark]

export type Marks = Record<string, { mark: Mark; markedAt: string }>

const NEXT_MARK: Record<Mark, Mark> = {
  [Mark.None]: Mark.Prioritise,
  [Mark.Prioritise]: Mark.Learnt,
  [Mark.Learnt]: Mark.None,
}

export const loadMarks = (): Marks => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')

export const storeMarks = (marks: Marks) => localStorage.setItem(STORAGE_KEY, JSON.stringify(marks))

export const clearMarks = () => localStorage.removeItem(STORAGE_KEY)

export const getMark = (marks: Marks, country: Country) => marks[country.name]?.mark ?? Mark.None

export const cycleMark = (marks: Marks, country: Country): Marks => ({
  ...marks,
  [country.name]: { mark: NEXT_MARK[getMark(marks, country)], markedAt: new Date().toISOString() },
})

export const mergeMarks = (marks: Marks, imported: Marks): Marks => {
  const merged = { ...marks }
  for (const [name, entry] of Object.entries(imported)) {
    if (!merged[name] || entry.markedAt > merged[name].markedAt) merged[name] = entry
  }
  return merged
}
