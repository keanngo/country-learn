import { useState } from 'react'
import { Button, Paper, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { GuessResult, type NameThemAll } from './name-them-all-rules'
import { BackToMapButton, CountryNameInput, QuitButton, QuizBar, QuizScore } from '../quiz-bar'
import { ShareButton } from '../share-button'

type NameThemAllBarProps = {
  quiz: NameThemAll
  shareLink: string
  onGuess: (guess: string) => GuessResult
  onGiveUp: () => void
  onTryAgain: () => void
  onRetryIncorrect: () => void
  best: number | undefined
  isNewBest: boolean
  onQuit: () => void
}

export const NameThemAllBar = ({ quiz, shareLink, onGuess, onGiveUp, onTryAgain, onRetryIncorrect, best, isNewBest, onQuit }: NameThemAllBarProps) => {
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

  const finalScore = t('score', { right: namedCount, total })
  const bestText = best === undefined ? t('noBest') : t('best', { best })

  return (
    <QuizBar>
      <QuizScore
        score={quiz.isOver ? finalScore : `${namedCount} / ${total}`}
        best={quiz.retryIncorrectOfId ? undefined : bestText}
      />
      {quiz.isOver ? (
        <>
          {isNewBest && <Text fw={700} c="green.9">{t('newBest')}</Text>}
          {!quiz.retryIncorrectOfId && <ShareButton message={t('shareScore', { score: finalScore })} link={shareLink} />}
          <Button onClick={onTryAgain}>{t('tryAgain')}</Button>
          {namedCount < total && <Button className="soft-button" onClick={onRetryIncorrect}>{t('retryIncorrect')}</Button>}
          <BackToMapButton onQuit={onQuit} />
        </>
      ) : (
        <>
          <CountryNameInput
            isWrong={feedback === GuessResult.Wrong}
            value={guess}
            onChange={(typed) => {
              setGuess(typed)
              setFeedback(null)
            }}
            onEnter={submitGuess}
            onAnimationEnd={() => setFeedback(null)}
          />
          {feedback === GuessResult.AlreadyNamed && (
            <Paper className="above-bar" shadow="md">
              {t('alreadyNamed')}
            </Paper>
          )}
          <Button
            className="soft-button"
            onClick={() => {
              setGuess('')
              setFeedback(null)
              onGiveUp()
            }}
          >
            {t('giveUp')}
          </Button>
          <QuitButton onQuit={onQuit} />
        </>
      )}
    </QuizBar>
  )
}
