import { useState } from 'react'
import { Button, Group, Paper, Text, TextInput } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { GuessResult, type NameThemAll } from './name-them-all-rules'
import '../quiz.css'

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
      <Paper className="quiz-bar" shadow="sm" p="sm" radius="md">
        <Group gap="xs" wrap="nowrap">
          {quiz.isOver ? (
            <>
              {isNewBest && <Text span fw={700} c="green.8">{t('newBest')}</Text>}
              <Button variant="default" onClick={onTryAgain}>{t('tryAgain')}</Button>
              {namedCount < total && <Button variant="default" onClick={onRetryIncorrect}>{t('retryIncorrect')}</Button>}
              <Button variant="default" onClick={onQuit}>{t('backToMap')}</Button>
            </>
          ) : (
            <>
              <TextInput
                w={280}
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
              {feedback === GuessResult.AlreadyNamed && <Text span c="dimmed">{t('alreadyNamed')}</Text>}
              <Button
                variant="default"
                onClick={() => {
                  setGuess('')
                  setFeedback(null)
                  onGiveUp()
                }}
              >
                {t('giveUp')}
              </Button>
              <Button variant="default" onClick={onQuit}>{t('quit')}</Button>
            </>
          )}
        </Group>
      </Paper>
      <Paper className="name-counter" shadow="sm" p="sm" radius="md" fw={700}>
        {quiz.isOver ? t('score', { right: namedCount, total }) : `${namedCount} / ${total}`}
        {!quiz.retryIncorrectOfId && <> · {best === undefined ? t('noBest') : t('best', { best })}</>}
      </Paper>
    </>
  )
}
