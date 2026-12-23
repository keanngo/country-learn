import { isCorrect } from '../check-answer'
import { createQuizId, pickWeightedCountries, type Quiz } from '../quiz'
import { countries, type Country } from '../../countries/countries'
import type { Marks } from '../../marks'

export type SuddenDeath = Quiz & {
  current: number
  score: number
  isOver: boolean
  guessed: Country | null
}

export const createSuddenDeath = (from: Country[], marks: Marks): SuddenDeath => ({
  id: createQuizId(),
  countries: pickWeightedCountries(from, from.length, marks),
  current: 0,
  score: 0,
  isOver: false,
  guessed: null,
})

export const getCurrentCountry = (quiz: SuddenDeath) => quiz.countries[quiz.current]

export const getAsked = (quiz: SuddenDeath) => quiz.countries.slice(0, quiz.current + 1)

export const isShowingRight = (quiz: SuddenDeath) => !quiz.isOver && quiz.score > quiz.current

export const isWon = (quiz: SuddenDeath) => quiz.score === quiz.countries.length

export const addRight = (quiz: SuddenDeath): SuddenDeath => {
  const score = quiz.score + 1
  return { ...quiz, score, isOver: score === quiz.countries.length }
}

export const answerSuddenDeath = (quiz: SuddenDeath, answer: string): SuddenDeath => {
  if (!isCorrect(answer, getCurrentCountry(quiz))) {
    const guessed = countries.find((country) => isCorrect(answer, country)) ?? null
    return { ...quiz, isOver: true, guessed }
  }
  return addRight(quiz)
}

export const moveToNextCountry = (quiz: SuddenDeath): SuddenDeath => ({ ...quiz, current: quiz.score })

export const getSuddenDeathClassName = (quiz: SuddenDeath, country: Country) => {
  if (country === quiz.guessed) return 'guessed'
  const index = quiz.countries.indexOf(country)
  if (index === -1 || index > quiz.current) return ''
  if (index < quiz.score) return 'named'
  return quiz.isOver ? 'missed' : 'asked current'
}
