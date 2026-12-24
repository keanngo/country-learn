import type { Country } from '../countries/countries'
import { getMarkProgress, Mark, type MarkEntry, type MarkProgress, type Marks } from '../marks'
import { CORRECT_ANSWERS_TO_MOVE_UP } from '../settings'
import { QUIZ_TYPE_NAMES, type QuizType } from './quiz'

export type MainQuizType = typeof QuizType.SuddenDeath | typeof QuizType.FindOnMap

export type AnsweredCountry = {
  country: Country
  isRight: boolean
  before: MarkEntry | undefined
  after: MarkProgress
}

const MARK_AFTER_ENOUGH_CORRECT: Record<Mark, Mark> = {
  [Mark.Prioritise]: Mark.Normal,
  [Mark.Normal]: Mark.Learnt,
  [Mark.Learnt]: Mark.Learnt,
}

const MARK_AFTER_MISS: Record<Mark, Mark> = {
  [Mark.Learnt]: Mark.Normal,
  [Mark.Normal]: Mark.Prioritise,
  [Mark.Prioritise]: Mark.Prioritise,
}

const addCorrectQuiz = (progress: MarkProgress, quizName: string): MarkProgress =>
  progress.mark === Mark.Learnt ? progress : { ...progress, correctInQuiz: [...progress.correctInQuiz, quizName] }

const moveUpIfReady = (progress: MarkProgress): MarkProgress =>
  progress.correctInQuiz.length < CORRECT_ANSWERS_TO_MOVE_UP[progress.mark]
    ? progress
    : { mark: MARK_AFTER_ENOUGH_CORRECT[progress.mark], correctInQuiz: [] }

const moveDown = ({ mark }: MarkProgress): MarkProgress => ({ mark: MARK_AFTER_MISS[mark], correctInQuiz: [] })

export const answerCountry = (country: Country, isRight: boolean, marks: Marks, type: MainQuizType): AnsweredCountry => {
  const progress = getMarkProgress(marks, country)
  const after = isRight ? moveUpIfReady(addCorrectQuiz(progress, QUIZ_TYPE_NAMES[type])) : moveDown(progress)
  return { country, isRight, before: marks[country.name], after }
}

export const hasChange = ({ before, after }: AnsweredCountry) => after.mark !== (before?.mark ?? Mark.Normal)
