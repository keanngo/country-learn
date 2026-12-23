import { useState } from 'react'
import { QUIZ_TYPE_NAMES, QuizType, type QuizSetup } from '../quiz'
import { saveQuiz } from '../quiz-history'
import { answerSuddenDeath, createSuddenDeath, getAsked, getCurrentCountry, moveToNextCountry, type SuddenDeath } from './sudden-death-rules'

export const useSuddenDeath = ({ countries, filters, marks, camera, bests }: QuizSetup) => {
  const [quiz, setQuiz] = useState<SuddenDeath | null>(null)

  const begin = (next: SuddenDeath) => {
    setQuiz(next)
    camera.jumpTo(getCurrentCountry(next))
  }

  const finish = (ended: SuddenDeath) => {
    setQuiz(ended)
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.SuddenDeath], filters, { ...ended, countries: getAsked(ended) }, ended.countries.slice(0, ended.score))
    bests.saveScore(QuizType.SuddenDeath, ended, ended.score)
    camera.panToWorld()
  }

  const answer = (typed: string) => {
    const answered = answerSuddenDeath(quiz!, typed)
    if (answered.isOver) finish(answered)
    else setQuiz(answered)
  }

  return {
    quiz,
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
