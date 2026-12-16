import { isCorrect } from './check-answer'
import type { Country } from '../countries/countries'

export type NameThemAll = {
  countries: Country[]
  named: Country[]
  isOver: boolean
}

export const GuessResult = {
  Right: 'right',
  Wrong: 'wrong',
  AlreadyNamed: 'already named',
} as const

export type GuessResult = (typeof GuessResult)[keyof typeof GuessResult]

export const createNameThemAll = (countries: Country[]): NameThemAll => ({
  countries,
  named: [],
  isOver: false,
})

export const getUnnamed = (quiz: NameThemAll) =>
  quiz.countries.filter((country) => !quiz.named.includes(country))

export const findGuessedCountry = (countries: Country[], guess: string) =>
  countries.find((country) => isCorrect(guess, country))

export const nameCountry = (quiz: NameThemAll, country: Country): NameThemAll => {
  const named = [...quiz.named, country]
  return { ...quiz, named, isOver: named.length === quiz.countries.length }
}

export const giveUp = (quiz: NameThemAll): NameThemAll => ({ ...quiz, isOver: true })

export const getNameThemAllClassName = (quiz: NameThemAll, country: Country) => {
  if (!quiz.countries.includes(country)) return ''
  if (quiz.named.includes(country)) return 'named'
  return quiz.isOver ? 'missed' : 'unnamed'
}
