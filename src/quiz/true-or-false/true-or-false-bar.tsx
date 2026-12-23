import { useEffect, useEffectEvent } from 'react'
import { Button, Group, Paper, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { NEXT_COUNTRY_DELAY_MS, REAL_NAME_DELAY_MS } from '../../settings'
import { getCurrentCountry, isShowingRight, isWon } from '../sudden-death/sudden-death-rules'
import { isShownTrue, type TrueOrFalse } from './true-or-false-rules'
import '../quiz.css'

type TrueOrFalseBarProps = {
  quiz: TrueOrFalse
  best: number | undefined
  isNewBest: boolean
  onAnswer: (answer: boolean) => void
  onNext: () => void
  onStart: () => void
  onQuit: () => void
}

export const TrueOrFalseBar = ({ quiz, best, isNewBest, onAnswer, onNext, onStart, onQuit }: TrueOrFalseBarProps) => {
  const { t } = useTranslation()
  const name = t(getCurrentCountry(quiz).name, { ns: 'countries' })
  const shownName = t(quiz.shown.name, { ns: 'countries' })

  const isWaiting = isShowingRight(quiz)
  const delay = isShownTrue(quiz) ? NEXT_COUNTRY_DELAY_MS : REAL_NAME_DELAY_MS
  const moveToNext = useEffectEvent(onNext)

  useEffect(() => {
    if (!isWaiting) return
    const timer = setTimeout(() => moveToNext(), delay)
    return () => clearTimeout(timer)
  }, [isWaiting, delay])

  const confirmQuit = () => {
    if (window.confirm(t('confirmQuit'))) onQuit()
  }

  const getMessage = () => {
    if (isWon(quiz)) return t('allRight', { count: quiz.score })
    if (!quiz.isOver && !isWaiting) return t('isThis', { country: shownName })
    const mark = isWaiting ? '✓' : '✗'
    if (!isShownTrue(quiz)) return `${mark} ${t('notCountry', { country: shownName })} → ${name}`
    return `${mark} ${isWaiting ? name : t('itIs', { country: name })}`
  }

  const getColor = () => {
    if (isWaiting || isWon(quiz)) return 'green.9'
    return quiz.isOver ? 'red.7' : undefined
  }

  return (
    <>
      <Paper className="quiz-bar" shadow="sm" p="sm" radius="md">
        <Group gap="xs" wrap="nowrap">
          <Text span className="result" w={280} ta="center" fw={quiz.isOver ? undefined : 700} c={getColor()}>
            {getMessage()}
          </Text>
          {quiz.isOver ? (
            <>
              {isNewBest && <Text span fw={700} c="green.9">{t('newBest')}</Text>}
              <Button variant="default" onClick={onStart}>{t('newQuiz')}</Button>
              <Button variant="default" onClick={onQuit}>{t('backToMap')}</Button>
            </>
          ) : (
            <>
              <Button size="lg" color="green.9" disabled={isWaiting} onClick={() => onAnswer(true)}>{t('true')}</Button>
              <Button size="lg" color="red.7" disabled={isWaiting} onClick={() => onAnswer(false)}>{t('false')}</Button>
              <Button variant="default" onClick={confirmQuit}>{t('quit')}</Button>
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
