import { useState } from 'react'
import type { Country } from '../../countries/countries'
import { QUIZ_TYPE_NAMES, QuizType, type QuizSetup } from '../quiz'
import { saveQuiz } from '../quiz-history'
import {
  answerSuddenDeath,
  createSuddenDeath,
  getAsked,
  getCurrentCountry,
  getSuddenDeathClassName,
  moveToNextCountry,
  type SuddenDeath,
} from './sudden-death-rules'

export const useSuddenDeath = ({ countries, filters, marks, camera, bests, markChanges }: QuizSetup) => {
  const [quiz, setQuiz] = useState<SuddenDeath | null>(null)

  const begin = (next: SuddenDeath) => {
    setQuiz(next)
    camera.jumpTo(getCurrentCountry(next))
  }

  const finish = (ended: SuddenDeath) => {
    setQuiz(ended)
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.SuddenDeath], filters, { ...ended, countries: getAsked(ended) }, ended.countries.slice(0, ended.score))
    bests.saveScore(QuizType.SuddenDeath, ended, ended.score)
    markChanges.update(getAsked(ended), ended.score, QuizType.SuddenDeath)
    camera.panToWorld()
  }

  const answer = (typed: string) => {
    const answered = answerSuddenDeath(quiz!, typed)
    if (answered.isOver) finish(answered)
    else setQuiz(answered)
  }

  return {
    quiz,
    getClassName: (country: Country) => getSuddenDeathClassName(quiz!, country),
    isHidingName: (country: Country) => !quiz!.isOver && getCurrentCountry(quiz!) === country,
    start: () => {
      begin(createSuddenDeath(countries, marks))
      bests.clearNewBest()
    },
    quit: () => setQuiz(null),
    answer,
    moveToNext: () => begin(moveToNextCountry(quiz!)),
    best: bests.getBestFor(QuizType.SuddenDeath),
  }
}
