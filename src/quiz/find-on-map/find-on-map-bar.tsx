import { useEffect, useEffectEvent } from 'react'
import { Button, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import type { FindOnMap } from './find-on-map-rules'
import { getCurrentCountry, isShowingRight, isWon } from '../sudden-death/sudden-death-rules'
import { NEXT_COUNTRY_DELAY_MS } from '../../settings'
import { BackToMapButton, QuitButton, QuizBar, QuizScore } from '../quiz-bar'
import { ShareButton } from '../share-button'

type FindOnMapBarProps = {
  quiz: FindOnMap
  shareLink: string
  best: number | undefined
  isNewBest: boolean
  onNext: () => void
  onStart: () => void
  onQuit: () => void
}

export const FindOnMapBar = ({ quiz, shareLink, best, isNewBest, onNext, onStart, onQuit }: FindOnMapBarProps) => {
  const { t } = useTranslation()
  const name = t(getCurrentCountry(quiz).name, { ns: 'countries' })

  const isWaiting = isShowingRight(quiz)
  const moveToNext = useEffectEvent(onNext)

  useEffect(() => {
    if (!isWaiting) return
    const timer = setTimeout(() => moveToNext(), NEXT_COUNTRY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [isWaiting])

  return (
    <QuizBar>
      <QuizScore score={t('inARow', { count: quiz.score })} best={best === undefined ? t('noBest') : t('best', { best })} />
      {quiz.isOver ? (
        <>
          <div>
            <Text className="result" c={isWon(quiz) ? 'green.9' : 'red.7'}>
              {isWon(quiz)
                ? t('allFound', { count: quiz.score })
                : `✗ ${t(quiz.guessed!.name, { ns: 'countries' })} → ${name}`}
            </Text>
            {isNewBest && <Text fw={700} c="green.9">{t('newBest')}</Text>}
          </div>
          <ShareButton message={t('shareScore', { score: t('inARow', { count: quiz.score }) })} link={shareLink} />
          <Button onClick={onStart}>{t('newQuiz')}</Button>
          <BackToMapButton onQuit={onQuit} />
        </>
      ) : (
        <>
          <Text className="asked-name">{name}</Text>
          <QuitButton onQuit={onQuit} />
        </>
      )}
    </QuizBar>
  )
}
