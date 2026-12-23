import { useState } from 'react'
import type { Country } from '../../countries/countries'
import {
  createCountryByCountry,
  createCountryByCountryRetryIncorrect,
  getCountryByCountryClassName,
  retryCountryByCountry,
  submitCountryByCountry,
  type CountryByCountry,
} from './country-by-country-rules'
import { QUIZ_TYPE_NAMES, QuizType, type QuizSetup } from '../quiz'
import { saveQuiz } from '../quiz-history'

export const useCountryByCountry = ({ countries, size, filters, marks, camera }: QuizSetup) => {
  const [quiz, setQuiz] = useState<CountryByCountry | null>(null)

  const begin = (next: CountryByCountry) => {
    setQuiz(next)
    camera.panToArea(filters)
  }

  const finish = (ended: CountryByCountry) => {
    setQuiz(ended)
    const right = ended.countries.filter((_, index) => ended.results![index])
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.CountryByCountry], filters, ended, right)
  }

  return {
    quiz,
    getClassName: (country: Country) => getCountryByCountryClassName(quiz!, country),
    isHidingName: (country: Country) => !quiz!.results && quiz!.countries.includes(country),
    start: () => begin(createCountryByCountry(countries, size, marks)),
    quit: () => setQuiz(null),
    moveTo: (index: number) => setQuiz({ ...quiz!, current: index }),
    saveAnswer: (answer: string) => setQuiz({ ...quiz!, answers: quiz!.answers.with(quiz!.current, answer) }),
    submit: () => finish(submitCountryByCountry(quiz!)),
    retry: () => begin(retryCountryByCountry(quiz!)),
    retryIncorrect: () => begin(createCountryByCountryRetryIncorrect(quiz!)),
  }
}
