import { useState } from 'react'
import { GuessResult, type NameThemAll } from './name-them-all'
import './quiz.css'

type NameThemAllBarProps = {
  quiz: NameThemAll
  onGuess: (guess: string) => GuessResult
  onGiveUp: () => void
  onTryAgain: () => void
  onRetryIncorrect: () => void
  onQuit: () => void
}

export const NameThemAllBar = ({ quiz, onGuess, onGiveUp, onTryAgain, onRetryIncorrect, onQuit }: NameThemAllBarProps) => {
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
            <button onClick={onTryAgain}>Try again</button>
            {namedCount < total && <button onClick={onRetryIncorrect}>Retry incorrect</button>}
            <button onClick={onQuit}>Back to map</button>
          </>
        ) : (
          <>
            <input
              autoFocus
              autoComplete="off"
              spellCheck={false}
              aria-label="Country name"
              className={feedback === GuessResult.Wrong ? 'wrong' : ''}
              value={guess}
              onChange={(event) => {
                setGuess(event.target.value)
                setFeedback(null)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') submitGuess()
              }}
              onAnimationEnd={() => setFeedback(null)}
            />
            {feedback === GuessResult.AlreadyNamed && <span className="already-named">Already named</span>}
            <button
              onClick={() => {
                setGuess('')
                setFeedback(null)
                onGiveUp()
              }}
            >
              Give up
            </button>
            <button onClick={onQuit}>Quit</button>
          </>
        )}
      </div>
      <strong className="name-counter">
        {quiz.isOver ? `${namedCount} out of ${total}` : `${namedCount} / ${total}`}
      </strong>
    </>
  )
}
