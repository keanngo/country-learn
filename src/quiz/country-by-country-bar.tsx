import { useEffect } from 'react'
import { getIncorrect, WHOLE_MAP, type CountryByCountry } from './country-by-country'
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
  const answer = quiz.answers[quiz.current].trim()
  const { name } = quiz.countries[quiz.current]
  return (
    <div className={isRight ? 'result right' : 'result'}>
      {isRight ? '✓' : '✗'} {answer === name ? name : `${answer || 'No answer'} → ${name}`}
    </div>
  )
}

export const CountryByCountryBar = ({ quiz, onMove, onAnswer, onSubmit, onRetry, onRetryIncorrect, onStart, onQuit }: CountryByCountryBarProps) => {
  const { current, answers, results } = quiz
  const isWholeMap = current === WHOLE_MAP
  const isFirst = current <= 0
  const isLast = current === answers.length - 1

  useEffect(() => {
    const moveWithArrowKeys = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      if (event.key === 'ArrowLeft' && !isFirst) onMove(current - 1)
      if (event.key === 'ArrowRight' && !isLast) onMove(current + 1)
    }
    window.addEventListener('keydown', moveWithArrowKeys)
    return () => window.removeEventListener('keydown', moveWithArrowKeys)
  })

  return (
    <div className="quiz-bar">
      {results && (
        <strong className="score">
          {results.filter((isRight) => isRight).length} out of {results.length}
        </strong>
      )}
      <button aria-label="Previous country" disabled={isFirst} onClick={() => onMove(current - 1)}>
        ←
      </button>
      {isWholeMap ? (
        <div className="start-hint">Press → to start</div>
      ) : results ? (
        <Result quiz={quiz} isRight={results[current]} />
      ) : (
        <input
          key={current}
          autoFocus
          autoComplete="off"
          spellCheck={false}
          aria-label="Country name"
          value={answers[current]}
          onChange={(event) => onAnswer(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            if (isLast) onSubmit()
            else onMove(current + 1)
          }}
        />
      )}
      <button aria-label="Next country" disabled={isLast} onClick={() => onMove(current + 1)}>
        →
      </button>
      <span className="progress">
        {isWholeMap ? 'Map' : `${current + 1} of ${answers.length}`}
      </span>
      {results ? (
        <>
          <button key="try-again" onClick={onRetry}>Try again</button>
          {getIncorrect(quiz).length > 0 && (
            <button key="retry-incorrect" onClick={onRetryIncorrect}>Retry incorrect</button>
          )}
          <button key="new-quiz" onClick={onStart}>New quiz</button>
        </>
      ) : (
        <button key="submit" disabled={isWholeMap} onClick={onSubmit}>Submit</button>
      )}
      <button onClick={onQuit}>{results ? 'Back to map' : 'Quit'}</button>
    </div>
  )
}
