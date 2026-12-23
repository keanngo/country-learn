import { useEffect, useEffectEvent } from 'react'
import { Button, Group, Paper, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import type { FindOnMap } from './find-on-map-rules'
import { getCurrentCountry, isShowingRight, isWon } from '../sudden-death/sudden-death-rules'
import { NEXT_COUNTRY_DELAY_MS } from '../../settings'
import '../quiz.css'

type FindOnMapBarProps = {
  quiz: FindOnMap
  best: number | undefined
  isNewBest: boolean
  onNext: () => void
  onStart: () => void
  onQuit: () => void
}

export const FindOnMapBar = ({ quiz, best, isNewBest, onNext, onStart, onQuit }: FindOnMapBarProps) => {
  const { t } = useTranslation()
  const name = t(getCurrentCountry(quiz).name, { ns: 'countries' })

  const isWaiting = isShowingRight(quiz)
  const moveToNext = useEffectEvent(onNext)

  useEffect(() => {
    if (!isWaiting) return
    const timer = setTimeout(() => moveToNext(), NEXT_COUNTRY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [isWaiting])

  const confirmQuit = () => {
    if (window.confirm(t('confirmQuit'))) onQuit()
  }

  return (
    <>
      <Paper className="quiz-bar" shadow="sm" p="sm" radius="md">
        <Group gap="xs" wrap="nowrap">
          {quiz.isOver ? (
            <>
              <Text span className="result" w={280} ta="center" c={isWon(quiz) ? 'green.8' : 'red.8'}>
                {isWon(quiz)
                  ? t('allFound', { count: quiz.score })
                  : `✗ ${t(quiz.guessed!.name, { ns: 'countries' })} → ${name}`}
              </Text>
              {isNewBest && <Text span fw={700} c="green.8">{t('newBest')}</Text>}
              <Button variant="default" onClick={onStart}>{t('newQuiz')}</Button>
              <Button variant="default" onClick={onQuit}>{t('backToMap')}</Button>
            </>
          ) : (
            <>
              <Text span className="asked-name" miw={280} ta="center" fw={700}>{name}</Text>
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
