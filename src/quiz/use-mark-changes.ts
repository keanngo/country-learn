import { useState } from 'react'
import type { Country } from '../countries/countries'
import { getMark, getMarkProgress, restoreMark, setMarkProgress, type Marks } from '../marks'
import { answerCountry, hasChange, type AnsweredCountry, type MainQuizType } from './mark-rules'

export const useMarkChanges = (marks: Marks, onMarksChange: (marks: Marks) => void) => {
  const [answered, setAnswered] = useState<AnsweredCountry[]>([])

  const isOn = (row: AnsweredCountry) => hasChange(row) && getMark(marks, row.country) === row.after.mark

  return {
    answered,
    isOn,
    update: (asked: Country[], score: number, type: MainQuizType) => {
      const rows = asked.map((country, index) => answerCountry(country, index < score, marks, type)).toReversed()
      setAnswered(rows)

      let next = marks
      for (const { country, after } of rows) {
        const isUnchanged = after === getMarkProgress(marks, country)
        if (!isUnchanged) next = setMarkProgress(next, country, after)
      }
      onMarksChange(next)
    },
    toggle: (row: AnsweredCountry) =>
      onMarksChange(
        isOn(row) ? restoreMark(marks, row.country, row.before) : setMarkProgress(marks, row.country, row.after),
      ),
    clear: () => setAnswered([]),
  }
}

export type MarkChanges = ReturnType<typeof useMarkChanges>
