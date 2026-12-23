import type { Country } from '../../countries/countries'
import { addRight, getCurrentCountry, isShowingRight, type SuddenDeath } from '../sudden-death/sudden-death-rules'

// The same as a sudden-death quiz, but answered by clicking. guessed is the wrong country clicked.
export type FindOnMap = SuddenDeath

const isFound = (quiz: FindOnMap, country: Country) => quiz.countries.slice(0, quiz.score).includes(country)

export const canClick = (quiz: FindOnMap, country: Country) =>
  !quiz.isOver && !isShowingRight(quiz) && !isFound(quiz, country)

export const answerFindOnMap = (quiz: FindOnMap, clicked: Country): FindOnMap =>
  clicked === getCurrentCountry(quiz) ? addRight(quiz) : { ...quiz, isOver: true, guessed: clicked }

export const getFindOnMapClassName = (quiz: FindOnMap, country: Country) => {
  if (country === quiz.guessed) return 'guessed'
  if (isFound(quiz, country)) return 'named'
  if (quiz.isOver) return country === getCurrentCountry(quiz) ? 'missed' : ''
  return quiz.countries.includes(country) ? 'unnamed' : ''
}
