import { countries, getCountriesIn, type Area } from '../countries/countries'
import { countLearnt, type Marks } from '../marks'
import { QUIZ_TYPE_NAMES, QuizType } from './quiz'
import type { QuizRecord } from './quiz-history'

const MASTERY_QUIZ_TYPES = [QuizType.SuddenDeath, QuizType.FindOnMap]

const getQuizzesFor = (quizzes: QuizRecord[], area: Area, type: QuizType) =>
  quizzes.filter(
    (quiz) => quiz.type === QUIZ_TYPE_NAMES[type] && quiz.filters.continent === (area || 'World') && !quiz.retryIncorrectOfId,
  )

const hasExtraFilters = ({ filters: { region, population, bestKnown } }: QuizRecord) =>
  region !== null || population.min !== null || population.max !== null || bestKnown !== countries.length

export const countAttempts = (quizzes: QuizRecord[], area: Area) =>
  MASTERY_QUIZ_TYPES.flatMap((type) => getQuizzesFor(quizzes, area, type)).filter((quiz) => !hasExtraFilters(quiz)).length

const getMostRight = (quizzes: QuizRecord[], area: Area, type: QuizType) => {
  const names = new Set(getCountriesIn(area).map(({ name }) => name))
  const scores = getQuizzesFor(quizzes, area, type).map((quiz) => quiz.right.filter((name) => names.has(name)).length)
  return Math.max(0, ...scores)
}

type Learning = { marks: Marks; quizzes: QuizRecord[] }

type MasteryCriterion = {
  name: string
  namespace: 'translation' | 'quizTypes'
  count: (learning: Learning, area: Area) => number
}

// An area is mastered when all of these counts reach its number of countries.
export const MASTERY_CRITERIA: MasteryCriterion[] = [
  { name: 'learnt', namespace: 'translation', count: ({ marks }, area) => countLearnt(marks, area) },
  ...MASTERY_QUIZ_TYPES.map((type) => ({
    name: QUIZ_TYPE_NAMES[type],
    namespace: 'quizTypes' as const,
    count: ({ quizzes }: Learning, area: Area) => getMostRight(quizzes, area, type),
  })),
]

export const countCriteriaMet = (learning: Learning, area: Area) =>
  MASTERY_CRITERIA.filter(({ count }) => count(learning, area) === getCountriesIn(area).length).length

export const isMastered = (learning: Learning, area: Area) => countCriteriaMet(learning, area) === MASTERY_CRITERIA.length
