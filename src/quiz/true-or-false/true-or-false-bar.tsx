import { useEffect, useEffectEvent } from 'react'
import { Button, Divider, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { NEXT_COUNTRY_DELAY_MS, REAL_NAME_DELAY_MS } from '../../settings'
import { getCurrentCountry, isShowingRight, isWon } from '../sudden-death/sudden-death-rules'
import { isShownTrue, type TrueOrFalse } from './true-or-false-rules'
import { BackToMapButton, QuitButton, QuizBar, QuizScore } from '../quiz-bar'
import { ShareButton } from '../share-button'

type TrueOrFalseBarProps = {
  quiz: TrueOrFalse
  shareLink: string
  best: number | undefined
  isNewBest: boolean
  onAnswer: (answer: boolean) => void
  onNext: () => void
  onStart: () => void
  onQuit: () => void
}

export const TrueOrFalseBar = ({ quiz, shareLink, best, isNewBest, onAnswer, onNext, onStart, onQuit }: TrueOrFalseBarProps) => {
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
    <QuizBar>
      <QuizScore score={t('inARow', { count: quiz.score })} best={best === undefined ? t('noBest') : t('best', { best })} />
      <div>
        <Text className={quiz.isOver ? 'result' : 'result question'} c={getColor()}>
          {getMessage()}
        </Text>
        {isNewBest && <Text fw={700} c="green.9">{t('newBest')}</Text>}
      </div>
      {quiz.isOver ? (
        <>
          <ShareButton message={t('shareScore', { score: t('inARow', { count: quiz.score }) })} link={shareLink} />
          <Button onClick={onStart}>{t('newQuiz')}</Button>
          <BackToMapButton onQuit={onQuit} />
        </>
      ) : (
        <>
          <Button color="green.9" disabled={isWaiting} onClick={() => onAnswer(true)}>{t('true')}</Button>
          <Button color="red.7" disabled={isWaiting} onClick={() => onAnswer(false)}>{t('false')}</Button>
          <Divider orientation="vertical" />
          <QuitButton onQuit={onQuit} />
        </>
      )}
    </QuizBar>
  )
}
