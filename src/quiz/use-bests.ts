import { useState } from 'react'
import type { Filters } from '../country-filters'
import { getBest, loadBests, setBest, storeBests, type Bests } from './bests'
import { QUIZ_TYPE_NAMES, type Quiz, type QuizType } from './quiz'

export const useBests = (filters: Filters) => {
  const [bests, setBests] = useState(loadBests)
  const [isNewBest, setIsNewBest] = useState(false)

  const change = (next: Bests) => {
    storeBests(next)
    setBests(next)
  }

  const getBestFor = (type: QuizType) => getBest(bests, QUIZ_TYPE_NAMES[type], filters)

  const saveScore = (type: QuizType, quiz: Quiz, score: number) => {
    if (quiz.retryIncorrectOfId || score <= (getBestFor(type) ?? 0)) return
    change(setBest(bests, QUIZ_TYPE_NAMES[type], filters, score, quiz.id))
    setIsNewBest(true)
  }

  return { bests, change, getBestFor, isNewBest, clearNewBest: () => setIsNewBest(false), saveScore }
}

export type BestsState = ReturnType<typeof useBests>
