import { useEffect, useEffectEvent, useState } from 'react'
import { Button, Group, Paper, Text, TextInput } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { getCurrentCountry, isShowingRight, isWon, type SuddenDeath } from './sudden-death-rules'
import { NEXT_COUNTRY_DELAY_MS } from '../../settings'
import '../quiz.css'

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
    if (isWon(quiz))
      return (
        <Text span className="result" w={280} ta="center" c="green.9">
          {t('allNamed', { count: quiz.score })}
        </Text>
      )
    const name = t(getCurrentCountry(quiz).name, { ns: 'countries' })
    return (
      <Text span className="result" w={280} ta="center" c="red.7">
        ✗ {answer.trim() || t('noAnswer')} → {name}
      </Text>
    )
  }

  return (
    <>
      <Paper className="quiz-bar" shadow="sm" p="sm" radius="md">
        <Group gap="xs" wrap="nowrap">
          {quiz.isOver ? (
            <>
              {getResult()}
              {isNewBest && <Text span fw={700} c="green.9">{t('newBest')}</Text>}
              <Button variant="default" onClick={onStart}>{t('newQuiz')}</Button>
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
                readOnly={isWaiting}
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                onKeyDown={(event) => {
                  // isComposing: Enter is picking characters in a Chinese input method, not submitting
                  if (event.key !== 'Enter' || event.nativeEvent.isComposing || isWaiting || answer === '') return
                  onAnswer(answer)
                }}
              />
              <Button variant="default" onClick={onQuit}>{t('quit')}</Button>
            </>
          )}
        </Group>
      </Paper>
      <Paper className="name-counter" shadow="sm" p="sm" radius="md" fw={700}>
        {t('inARow', { count: quiz.score })} · {best === undefined ? t('noBest') : t('best', { best })}
      </Paper>
    </>
  )
}
