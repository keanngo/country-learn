import type { Country } from '../countries/countries'
import { getMarkProgress, Mark, type MarkEntry, type MarkProgress, type Marks } from '../marks'
import { QUIZ_TYPE_NAMES, QuizType } from './quiz'

export type MainQuizType = typeof QuizType.SuddenDeath | typeof QuizType.FindOnMap

export type AnsweredCountry = {
  country: Country
  isRight: boolean
  before: MarkEntry | undefined
  after: MarkProgress
}

const MAIN_QUIZZES: MainQuizType[] = [QuizType.SuddenDeath, QuizType.FindOnMap]

const MARK_AFTER_MISS: Record<Mark, Mark> = {
  [Mark.Learnt]: Mark.Normal,
  [Mark.Normal]: Mark.Prioritise,
  [Mark.Prioritise]: Mark.Prioritise,
}

const getMissingQuizzes = (correctInQuiz: string[]) => MAIN_QUIZZES.filter((type) => !correctInQuiz.includes(QUIZ_TYPE_NAMES[type]))

const addCorrectQuiz = (progress: MarkProgress, quizName: string): MarkProgress => {
  const { mark, correctInQuiz } = progress
  if (mark === Mark.Learnt) return progress
  if (mark === Mark.Normal && correctInQuiz.includes(quizName)) return progress
  return { mark, correctInQuiz: [...correctInQuiz, quizName] }
}

const moveUpIfReady = (progress: MarkProgress): MarkProgress => {
  const { mark, correctInQuiz } = progress
  if (mark === Mark.Prioritise && correctInQuiz.length >= 2) return { mark: Mark.Normal, correctInQuiz: [] }
  if (mark === Mark.Normal && getMissingQuizzes(correctInQuiz).length === 0) return { mark: Mark.Learnt, correctInQuiz: [] }
  return progress
}

const moveDown = ({ mark }: MarkProgress): MarkProgress => ({ mark: MARK_AFTER_MISS[mark], correctInQuiz: [] })

export const answerCountry = (country: Country, isRight: boolean, marks: Marks, type: MainQuizType): AnsweredCountry => {
  const progress = getMarkProgress(marks, country)
  const after = isRight ? moveUpIfReady(addCorrectQuiz(progress, QUIZ_TYPE_NAMES[type])) : moveDown(progress)
  return { country, isRight, before: marks[country.name], after }
}

export const hasChange = ({ before, after }: AnsweredCountry) => after.mark !== (before?.mark ?? Mark.Normal)

// The quiz a Normal country still needs. It has always just been right in the other one.
export const getMissingQuiz = ({ correctInQuiz }: MarkProgress) => QUIZ_TYPE_NAMES[getMissingQuizzes(correctInQuiz)[0]]
