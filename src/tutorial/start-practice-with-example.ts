import { getCountriesIn } from '../countries/countries'
import { DEFAULT_FILTERS, type Filters } from '../country-filters'
import { Mark, setMarkProgress, storeMarks, type Marks } from '../marks'
import { createQuizId, QuizType } from '../quiz/quiz'
import { createQuizRecord, storeQuizHistory } from '../quiz/quiz-history'
import { startPractice } from '../storage'

export const EXAMPLE_AREA = 'South America'

export const startPracticeWithExample = () => {
  const exampleCountries = getCountriesIn(EXAMPLE_AREA)
  const filters: Filters = { ...DEFAULT_FILTERS, continent: EXAMPLE_AREA }

  let marks: Marks = {}
  for (const country of exampleCountries) {
    marks = setMarkProgress(marks, country, { mark: Mark.Learnt, correctInQuiz: [] })
  }

  const quizzes = [QuizType.SuddenDeath, QuizType.FindOnMap].map((type) =>
    createQuizRecord(type, filters, { id: createQuizId(), countries: exampleCountries }, exampleCountries),
  )

  startPractice()
  storeMarks(marks)
  storeQuizHistory(quizzes)
}
