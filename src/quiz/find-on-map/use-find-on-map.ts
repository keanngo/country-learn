import { useState } from 'react'
import type { Country } from '../../countries/countries'
import { answerFindOnMap, canClick, getFindOnMapClassName, type FindOnMap } from './find-on-map-rules'
import { QUIZ_TYPE_NAMES, QuizType, type QuizSetup } from '../quiz'
import { saveQuiz } from '../quiz-history'
import { createSuddenDeath, getAsked, moveToNextCountry } from '../sudden-death/sudden-death-rules'

export const useFindOnMap = ({ countries, filters, marks, camera, bests, markChanges }: QuizSetup) => {
  const [quiz, setQuiz] = useState<FindOnMap | null>(null)

  const finish = (ended: FindOnMap) => {
    setQuiz(ended)
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.FindOnMap], filters, { ...ended, countries: getAsked(ended) }, ended.countries.slice(0, ended.score))
    bests.saveScore(QuizType.FindOnMap, ended, ended.score)
    markChanges.update(getAsked(ended), ended.score, QuizType.FindOnMap)
    camera.panToWorld()
  }

  return {
    quiz,
    getClassName: (country: Country) => getFindOnMapClassName(quiz!, country),
    isHidingName: () => !quiz!.isOver,
    start: () => {
      setQuiz(createSuddenDeath(countries, marks))
      camera.panToArea(filters)
      bests.clearNewBest()
    },
    quit: () => setQuiz(null),
    click: (country: Country) => {
      if (!canClick(quiz!, country)) return
      const answered = answerFindOnMap(quiz!, country)
      if (answered.isOver) finish(answered)
      else setQuiz(answered)
    },
    moveToNext: () => setQuiz(moveToNextCountry(quiz!)),
    best: bests.getBestFor(QuizType.FindOnMap),
  }
}
