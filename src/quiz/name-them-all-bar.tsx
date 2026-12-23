import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GuessResult, type NameThemAll } from './name-them-all'
import './quiz.css'

type NameThemAllBarProps = {
  quiz: NameThemAll
  onGuess: (guess: string) => GuessResult
  onGiveUp: () => void
  onTryAgain: () => void
  onRetryIncorrect: () => void
  best: number | undefined
  isNewBest: boolean
  onQuit: () => void
}

export const NameThemAllBar = ({ quiz, onGuess, onGiveUp, onTryAgain, onRetryIncorrect, best, isNewBest, onQuit }: NameThemAllBarProps) => {
  const { t } = useTranslation()
  const [guess, setGuess] = useState('')
  const [feedback, setFeedback] = useState<GuessResult | null>(null)
  const namedCount = quiz.named.length
  const total = quiz.countries.length

  const submitGuess = () => {
    if (guess.trim() === '') return
    const result = onGuess(guess)
    if (result === GuessResult.Right) setGuess('')
    setFeedback(result)
  }

  return (
    <>
      <div className="quiz-bar">
        {quiz.isOver ? (
          <>
            {isNewBest && <strong className="new-best">{t('newBest')}</strong>}
            <button onClick={onTryAgain}>{t('tryAgain')}</button>
            {namedCount < total && <button onClick={onRetryIncorrect}>{t('retryIncorrect')}</button>}
            <button onClick={onQuit}>{t('backToMap')}</button>
          </>
        ) : (
          <>
            <input
              autoFocus
              autoComplete="off"
              spellCheck={false}
              aria-label={t('countryName')}
              className={feedback === GuessResult.Wrong ? 'wrong' : ''}
              value={guess}
              onChange={(event) => {
                setGuess(event.target.value)
                setFeedback(null)
              }}
              onKeyDown={(event) => {
                // isComposing: Enter is picking characters in a Chinese input method, not submitting
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) submitGuess()
              }}
              onAnimationEnd={() => setFeedback(null)}
            />
            {feedback === GuessResult.AlreadyNamed && <span className="already-named">{t('alreadyNamed')}</span>}
            <button
              onClick={() => {
                setGuess('')
                setFeedback(null)
                onGiveUp()
              }}
            >
              {t('giveUp')}
            </button>
            <button onClick={onQuit}>{t('quit')}</button>
          </>
        )}
      </div>
      <strong className="name-counter">
        {quiz.isOver ? t('score', { right: namedCount, total }) : `${namedCount} / ${total}`}
        {!quiz.retryIncorrectOfId && <> · {best === undefined ? t('noBest') : t('best', { best })}</>}
      </strong>
    </>
  )
}
