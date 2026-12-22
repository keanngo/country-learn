import { useEffect, useEffectEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getCurrentCountry, isShowingRight, isWon, type SuddenDeath } from './sudden-death'
import { NEXT_COUNTRY_DELAY_MS } from '../settings'
import './quiz.css'

type SuddenDeathBarProps = {
  quiz: SuddenDeath
  best: number | undefined
  isNewBest: boolean
  onAnswer: (answer: string) => void
  onNext: () => void
  onStart: () => void
  onQuit: () => void
}

export const SuddenDeathBar = ({ quiz, best, isNewBest, onAnswer, onNext, onStart, onQuit }: SuddenDeathBarProps) => {
  const { t } = useTranslation()
  const [answer, setAnswer] = useState('')
  const isWaiting = isShowingRight(quiz)

  const moveToNext = useEffectEvent(() => {
    setAnswer('')
    onNext()
  })

  useEffect(() => {
    if (!isWaiting) return
    const timer = setTimeout(moveToNext, NEXT_COUNTRY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [isWaiting])

  const getResult = () => {
    if (isWon(quiz)) return <div className="result right">{t('allNamed', { count: quiz.score })}</div>
    const name = t(getCurrentCountry(quiz).name, { ns: 'countries' })
    return <div className="result">✗ {answer.trim() || t('noAnswer')} → {name}</div>
  }

  return (
    <>
      <div className="quiz-bar">
        {quiz.isOver ? (
          <>
            {getResult()}
            {isNewBest && <strong className="new-best">{t('newBest')}</strong>}
            <button onClick={onStart}>{t('newQuiz')}</button>
            <button onClick={onQuit}>{t('backToMap')}</button>
          </>
        ) : (
          <>
            <input
              autoFocus
              autoComplete="off"
              spellCheck={false}
              aria-label={t('countryName')}
              readOnly={isWaiting}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                // isComposing: Enter is picking characters in a Chinese input method, not submitting
                if (event.key !== 'Enter' || event.nativeEvent.isComposing || isWaiting || answer === '') return
                onAnswer(answer)
              }}
            />
            <button onClick={onQuit}>{t('quit')}</button>
          </>
        )}
      </div>
      <strong className="name-counter">
        {t('inARow', { count: quiz.score })} · {best === undefined ? t('noBest') : t('best', { best })}
      </strong>
    </>
  )
}
