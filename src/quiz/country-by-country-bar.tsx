import { useHotkeys } from '@mantine/hooks'
import { useTranslation } from 'react-i18next'
import { getIncorrect, type CountryByCountry } from './country-by-country'
import './quiz.css'

type CountryByCountryBarProps = {
  quiz: CountryByCountry
  onMove: (index: number) => void
  onAnswer: (answer: string) => void
  onSubmit: () => void
  onRetry: () => void
  onRetryIncorrect: () => void
  onStart: () => void
  onQuit: () => void
}

const Result = ({ quiz, isRight }: { quiz: CountryByCountry; isRight: boolean }) => {
  const { t } = useTranslation()
  const answer = quiz.answers[quiz.current].trim()
  const name = t(quiz.countries[quiz.current].name, { ns: 'countries' })
  return (
    <div className={isRight ? 'result right' : 'result'}>
      {isRight ? '✓' : '✗'} {answer === name ? name : `${answer || t('noAnswer')} → ${name}`}
    </div>
  )
}

export const CountryByCountryBar = ({ quiz, onMove, onAnswer, onSubmit, onRetry, onRetryIncorrect, onStart, onQuit }: CountryByCountryBarProps) => {
  const { t } = useTranslation()
  const { current, answers, results } = quiz
  const isFirst = current === 0
  const isLast = current === answers.length - 1

  useHotkeys(
    [
      ['ArrowLeft', () => !isFirst && onMove(current - 1)],
      ['ArrowRight', () => !isLast && onMove(current + 1)],
    ],
    ['TEXTAREA'],
  )

  return (
    <div className="quiz-bar">
      {results && (
        <strong className="score">
          {t('score', { right: results.filter((isRight) => isRight).length, total: results.length })}
        </strong>
      )}
      <button aria-label={t('previousCountry')} disabled={isFirst} onClick={() => onMove(current - 1)}>
        ←
      </button>
      {results ? (
        <Result quiz={quiz} isRight={results[current]} />
      ) : (
        <input
          key={current}
          autoFocus
          autoComplete="off"
          spellCheck={false}
          aria-label={t('countryName')}
          value={answers[current]}
          onChange={(event) => onAnswer(event.target.value)}
          onKeyDown={(event) => {
            // isComposing: Enter is picking characters in a Chinese input method, not submitting
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
            if (isLast) onSubmit()
            else onMove(current + 1)
          }}
        />
      )}
      <button aria-label={t('nextCountry')} disabled={isLast} onClick={() => onMove(current + 1)}>
        →
      </button>
      <span className="progress">
        {t('progress', { current: current + 1, total: answers.length })}
      </span>
      {results ? (
        <>
          <button key="try-again" onClick={onRetry}>{t('tryAgain')}</button>
          {getIncorrect(quiz).length > 0 && (
            <button key="retry-incorrect" onClick={onRetryIncorrect}>{t('retryIncorrect')}</button>
          )}
          <button key="new-quiz" onClick={onStart}>{t('newQuiz')}</button>
        </>
      ) : (
        <button key="submit" onClick={onSubmit}>{t('submit')}</button>
      )}
      <button onClick={onQuit}>{results ? t('backToMap') : t('quit')}</button>
    </div>
  )
}
