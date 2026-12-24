import { useEffect, useEffectEvent, useState } from 'react'
import { Button, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { getCurrentCountry, isShowingRight, isWon, type SuddenDeath } from './sudden-death-rules'
import { NEXT_COUNTRY_DELAY_MS } from '../../settings'
import { BackToMapButton, CountryNameInput, QuitButton, QuizBar, QuizScore } from '../quiz-bar'
import { ShareButton } from '../share-button'

type SuddenDeathBarProps = {
  quiz: SuddenDeath
  shareLink: string
  best: number | undefined
  isNewBest: boolean
  onAnswer: (answer: string) => void
  onNext: () => void
  onStart: () => void
  onQuit: () => void
}

export const SuddenDeathBar = ({ quiz, shareLink, best, isNewBest, onAnswer, onNext, onStart, onQuit }: SuddenDeathBarProps) => {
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
        <Text className="result" c="green.9">
          {t('allNamed', { count: quiz.score })}
        </Text>
      )
    const name = t(getCurrentCountry(quiz).name, { ns: 'countries' })
    return (
      <Text className="result" c="red.7">
        ✗ {answer.trim() || t('noAnswer')} → {name}
      </Text>
    )
  }

  return (
    <QuizBar>
      <QuizScore score={t('inARow', { count: quiz.score })} best={best === undefined ? t('noBest') : t('best', { best })} />
      {quiz.isOver ? (
        <>
          <div>
            {getResult()}
            {isNewBest && <Text fw={700} c="green.9">{t('newBest')}</Text>}
          </div>
          <ShareButton message={t('shareScore', { score: t('inARow', { count: quiz.score }) })} link={shareLink} />
          <Button onClick={onStart}>{t('newQuiz')}</Button>
          <BackToMapButton onQuit={onQuit} />
        </>
      ) : (
        <>
          <CountryNameInput
            readOnly={isWaiting}
            value={answer}
            onChange={setAnswer}
            onEnter={() => {
              if (!isWaiting && answer !== '') onAnswer(answer)
            }}
          />
          <QuitButton onQuit={onQuit} />
        </>
      )}
    </QuizBar>
  )
}
