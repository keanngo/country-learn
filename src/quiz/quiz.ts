// Each quiz type has its own folder with three files, such as sudden-death/:
//   sudden-death-rules.ts  rules: plain functions, no React
//   use-sudden-death.ts    hook: holds the state, saves the quiz, moves the camera
//   sudden-death-bar.tsx   component: the bar at the bottom of the map

import type { Country } from '../countries/countries'
import type { Filters } from '../country-filters'
import type { Camera } from '../hooks/use-camera'
import type { BestsState } from './use-bests'
import type { MarkChanges } from './use-mark-changes'
import type { QuizHistoryState } from './use-quiz-history'
import { getMark, type Marks } from '../marks'
import { MARK_WEIGHTS } from '../settings'

const ID_LENGTH = 12
const ID_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz0123456789'

export type Quiz = {
  id: string
  countries: Country[]
  retryIncorrectOfId?: string
}

export const createQuizId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(ID_LENGTH)), (byte) => ID_CHARACTERS[byte % ID_CHARACTERS.length]).join('')

export const pickWeightedCountries = (from: Country[], size: number, marks: Marks) => {
  const pool = [...from]
  return Array.from({ length: size }, () => {
    const weights = pool.map((country) => MARK_WEIGHTS[getMark(marks, country)])
    let target = Math.random() * weights.reduce((total, weight) => total + weight, 0)
    const index = weights.findIndex((weight) => (target -= weight) < 0)
    return pool.splice(index, 1)[0]
  })
}

export const QuizType = {
  SuddenDeath: 'sudden-death',
  FindOnMap: 'find-on-map',
  NameThemAll: 'name-them-all',
  TrueOrFalse: 'true-or-false',
  CountryByCountry: 'country-by-country',
} as const

export type QuizType = (typeof QuizType)[keyof typeof QuizType]

export const QUIZ_TYPE_NAMES: Record<QuizType, string> = {
  [QuizType.SuddenDeath]: 'Sudden death',
  [QuizType.FindOnMap]: 'Find on map',
  [QuizType.NameThemAll]: 'Name them all',
  [QuizType.TrueOrFalse]: 'True or false',
  [QuizType.CountryByCountry]: 'Country by country',
}

export type QuizSetup = {
  countries: Country[]
  size: number
  filters: Filters
  marks: Marks
  camera: Camera
  bests: BestsState
  markChanges: MarkChanges
  history: QuizHistoryState
}
