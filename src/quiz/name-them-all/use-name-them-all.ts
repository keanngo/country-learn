import { useState } from 'react'
import type { Country } from '../../countries/countries'
import {
  createNameThemAll,
  createNameThemAllRetryIncorrect,
  findGuessedCountry,
  getNameThemAllClassName,
  getUnnamed,
  giveUp,
  nameCountry,
  retryNameThemAll,
  GuessResult,
  type NameThemAll,
} from './name-them-all-rules'
import { QUIZ_TYPE_NAMES, QuizType, type QuizSetup } from '../quiz'
import { saveQuiz } from '../quiz-history'

export const useNameThemAll = ({ countries, filters, camera, bests }: QuizSetup) => {
  const [quiz, setQuiz] = useState<NameThemAll | null>(null)

  const begin = (next: NameThemAll) => {
    setQuiz(next)
    camera.panToArea(filters)
    bests.clearNewBest()
  }

  const finish = (ended: NameThemAll) => {
    setQuiz(ended)
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.NameThemAll], filters, ended, ended.named)
    bests.saveScore(QuizType.NameThemAll, ended, ended.named.length)
  }

  const guess = (typed: string): GuessResult => {
    const country = findGuessedCountry(getUnnamed(quiz!), typed)
    if (!country) return findGuessedCountry(quiz!.named, typed) ? GuessResult.AlreadyNamed : GuessResult.Wrong
    const named = nameCountry(quiz!, country)
    if (named.isOver) finish(named)
    else setQuiz(named)
    return GuessResult.Right
  }

  return {
    quiz,
    getClassName: (country: Country) => getNameThemAllClassName(quiz!, country),
    isHidingName: (country: Country) => !quiz!.isOver && getUnnamed(quiz!).includes(country),
    start: () => begin(createNameThemAll(countries)),
    quit: () => setQuiz(null),
    guess,
    giveUp: () => finish(giveUp(quiz!)),
    tryAgain: () => begin(retryNameThemAll(quiz!)),
    retryIncorrect: () => begin(createNameThemAllRetryIncorrect(quiz!)),
    best: bests.getBestFor(QuizType.NameThemAll),
  }
}
