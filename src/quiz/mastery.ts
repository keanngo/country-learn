import { countries, getCountriesIn, type Area } from '../countries/countries'
import { QUIZ_TYPE_NAMES, QuizType } from './quiz'
import type { QuizRecord } from './quiz-history'

export const MASTERY_QUIZ_TYPES = [QuizType.SuddenDeath, QuizType.NameThemAll]

const getQuizzesFor = (quizzes: QuizRecord[], area: Area, type: QuizType) =>
  quizzes.filter(
    (quiz) => quiz.type === QUIZ_TYPE_NAMES[type] && quiz.filters.continent === (area || 'World') && !quiz.retryIncorrectOfId,
  )

const hasExtraFilters = ({ filters: { region, population, bestKnown } }: QuizRecord) =>
  region !== null || population.min !== null || population.max !== null || bestKnown !== countries.length

export const countAttempts = (quizzes: QuizRecord[], area: Area) =>
  MASTERY_QUIZ_TYPES.flatMap((type) => getQuizzesFor(quizzes, area, type)).filter((quiz) => !hasExtraFilters(quiz)).length

export const getMostRight = (quizzes: QuizRecord[], area: Area, type: QuizType) => {
  const names = new Set(getCountriesIn(area).map(({ name }) => name))
  const scores = getQuizzesFor(quizzes, area, type).map((quiz) => quiz.right.filter((name) => names.has(name)).length)
  return Math.max(0, ...scores)
}

export const isMastered = (quizzes: QuizRecord[], area: Area) =>
  MASTERY_QUIZ_TYPES.every((type) => getMostRight(quizzes, area, type) === getCountriesIn(area).length)
