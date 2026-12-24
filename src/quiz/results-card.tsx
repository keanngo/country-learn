import { Button, Paper, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { Mark, MARK_COLORS } from '../marks'
import { MARK_FILL_DELAY_MS, MARK_FILL_STEP_MS, RESULTS_VISIBLE_ROWS } from '../settings'
import { getMissingQuiz, hasChange, type AnsweredCountry } from './mark-rules'
import type { MarkChanges } from './use-mark-changes'

export const ResultsCard = ({ markChanges }: { markChanges: MarkChanges }) => {
  const { t } = useTranslation()
  const { answered, isOn, toggle } = markChanges
  const updatedCount = answered.filter(isOn).length
  const changed = answered.slice(0, RESULTS_VISIBLE_ROWS + 1).filter(hasChange)

  const getNote = ({ isRight, after }: AnsweredCountry) => {
    if (!isRight || after.mark === Mark.Learnt) return t('noChange')
    if (after.mark === Mark.Prioritise) return t('needsOneMore')
    return t('needsQuiz', { quiz: t(getMissingQuiz(after), { ns: 'quizTypes' }) })
  }

  const getFillDelay = (row: AnsweredCountry) => {
    const position = changed.indexOf(row)
    return position === -1 ? 0 : MARK_FILL_DELAY_MS + position * MARK_FILL_STEP_MS
  }

  return (
    <Paper className="results-card" shadow="md" style={{ '--visible-rows': RESULTS_VISIBLE_ROWS }}>
      <Text className="results-title">{t('countriesAnswered', { count: answered.length })}</Text>
      <ul>
        {answered.map((row) => {
          const name = t(row.country.name, { ns: 'countries' })
          const { mark } = row.after
          return (
            <li key={row.country.code}>
              <span className="answered-name">
                {name} {!row.isRight && <span className="missed-label">✗ {t('missed')}</span>}
              </span>
              {hasChange(row) ? (
                <Button
                  className={`mark-button ${mark}`}
                  color={MARK_COLORS[mark]}
                  aria-label={`${name}: ${t(mark)}`}
                  aria-pressed={isOn(row)}
                  style={{ animationDelay: `${getFillDelay(row)}ms` }}
                  onClick={() => toggle(row)}
                >
                  {t(mark)}
                </Button>
              ) : (
                <span className="mark-note">{getNote(row)}</span>
              )}
            </li>
          )
        })}
      </ul>
      <Text className="updated-count" c={updatedCount === 0 ? 'ink.4' : 'green.9'}>
        {updatedCount === 0 ? t('noMarksUpdated') : t('marksUpdated', { count: updatedCount })}
      </Text>
    </Paper>
  )
}
