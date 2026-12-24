import { useState } from 'react'
import type { Country } from '../countries/countries'
import type { Filters } from '../country-filters'
import { createQuizRecord, loadQuizHistory, storeQuizHistory, type QuizRecord } from './quiz-history'
import type { Quiz, QuizType } from './quiz'

export const useQuizHistory = (filters: Filters) => {
  const [quizzes, setQuizzes] = useState(loadQuizHistory)

  const change = (next: QuizRecord[]) => {
    storeQuizHistory(next)
    setQuizzes(next)
  }

  const save = (type: QuizType, quiz: Quiz, right: Country[]) =>
    change([createQuizRecord(type, filters, quiz, right), ...loadQuizHistory()])

  return { quizzes, change, save }
}

export type QuizHistoryState = ReturnType<typeof useQuizHistory>
