import { geoDistance } from 'd3-geo'
import { countries, type Country } from '../../countries/countries'
import type { Marks } from '../../marks'
import { FALSE_NAME_NEAREST_COUNT } from '../../settings'
import { addRight, createSuddenDeath, getCurrentCountry, moveToNextCountry, type SuddenDeath } from '../sudden-death/sudden-death-rules'

// The same as a sudden-death quiz, but answered with True or False. shown is the country whose name is in the question.
export type TrueOrFalse = SuddenDeath & {
  shown: Country
}

const getFalseCountries = (country: Country) => {
  const getDistance = (other: Country) => geoDistance(country.numberPosition, other.numberPosition)
  const others = countries.filter((other) => other !== country)
  const nearest = others.toSorted((a, b) => getDistance(a) - getDistance(b)).slice(0, FALSE_NAME_NEAREST_COUNT)
  return others.filter((other) => other.region === country.region || nearest.includes(other))
}

const pickShown = (country: Country) => {
  if (Math.random() < 0.5) return country
  const falseCountries = getFalseCountries(country)
  return falseCountries[Math.floor(Math.random() * falseCountries.length)]
}

const withShown = (quiz: SuddenDeath): TrueOrFalse => ({ ...quiz, shown: pickShown(getCurrentCountry(quiz)) })

export const createTrueOrFalse = (from: Country[], marks: Marks) => withShown(createSuddenDeath(from, marks))

export const moveToNextQuestion = (quiz: TrueOrFalse) => withShown(moveToNextCountry(quiz))

export const isShownTrue = (quiz: TrueOrFalse) => quiz.shown === getCurrentCountry(quiz)

export const answerTrueOrFalse = (quiz: TrueOrFalse, answer: boolean): TrueOrFalse => {
  if (answer === isShownTrue(quiz)) return { ...addRight(quiz), shown: quiz.shown }
  return { ...quiz, isOver: true, guessed: isShownTrue(quiz) ? null : quiz.shown }
}
