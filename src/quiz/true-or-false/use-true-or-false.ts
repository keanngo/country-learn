import { useState } from 'react'
import type { Country } from '../../countries/countries'
import { QUIZ_TYPE_NAMES, QuizType, type QuizSetup } from '../quiz'
import { saveQuiz } from '../quiz-history'
import { getAsked, getCurrentCountry, getSuddenDeathClassName } from '../sudden-death/sudden-death-rules'
import { answerTrueOrFalse, createTrueOrFalse, moveToNextQuestion, type TrueOrFalse } from './true-or-false-rules'

export const useTrueOrFalse = ({ countries, filters, marks, camera, bests }: QuizSetup) => {
  const [quiz, setQuiz] = useState<TrueOrFalse | null>(null)

  const begin = (next: TrueOrFalse) => {
    setQuiz(next)
    camera.jumpTo(getCurrentCountry(next))
  }

  const finish = (ended: TrueOrFalse) => {
    setQuiz(ended)
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.TrueOrFalse], filters, { ...ended, countries: getAsked(ended) }, ended.countries.slice(0, ended.score))
    bests.saveScore(QuizType.TrueOrFalse, ended, ended.score)
    camera.panToWorld()
  }

  return {
    quiz,
    getClassName: (country: Country) => getSuddenDeathClassName(quiz!, country),
    isHidingName: (country: Country) => !quiz!.isOver && getCurrentCountry(quiz!) === country,
    start: () => {
      begin(createTrueOrFalse(countries, marks))
      bests.clearNewBest()
    },
    quit: () => setQuiz(null),
    answer: (answer: boolean) => {
      const answered = answerTrueOrFalse(quiz!, answer)
      if (answered.isOver) finish(answered)
      else setQuiz(answered)
    },
    moveToNext: () => begin(moveToNextQuestion(quiz!)),
    best: bests.getBestFor(QuizType.TrueOrFalse),
  }
}
