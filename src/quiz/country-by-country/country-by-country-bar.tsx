import { Button, Paper, Text } from '@mantine/core'
import { useHotkeys } from '@mantine/hooks'
import { useTranslation } from 'react-i18next'
import { getIncorrect, type CountryByCountry } from './country-by-country-rules'
import { BackToMapButton, CountryNameInput, QuitButton, QuizBar, QuizScore } from '../quiz-bar'
import { ShareButton } from '../share-button'

type CountryByCountryBarProps = {
  quiz: CountryByCountry
  shareLink: string
  onMove: (index: number) => void
  onAnswer: (answer: string) => void
  onSubmit: () => void
  onRetry: () => void
  onRetryIncorrect: () => void
  onStart: () => void
  onQuit: () => void
}

const Result = ({ quiz, isRight }: { quiz: CountryByCountry; isRight: boolean }) => {
  const { t } = useTranslation()
  const answer = quiz.answers[quiz.current].trim()
  const name = t(quiz.countries[quiz.current].name, { ns: 'countries' })
  return (
    <Text className="result" c={isRight ? 'green.9' : 'red.7'}>
      {isRight ? '✓' : '✗'} {answer === name ? name : `${answer || t('noAnswer')} → ${name}`}
    </Text>
  )
}

export const CountryByCountryBar = ({ quiz, shareLink, onMove, onAnswer, onSubmit, onRetry, onRetryIncorrect, onStart, onQuit }: CountryByCountryBarProps) => {
  const { t } = useTranslation()
  const { current, answers, results } = quiz
  const isFirst = current === 0
  const isLast = current === answers.length - 1

  useHotkeys(
    [
      ['ArrowLeft', () => !isFirst && onMove(current - 1)],
      ['ArrowRight', () => !isLast && onMove(current + 1)],
    ],
    ['TEXTAREA'],
  )

  if (results) {
    const score = t('score', { right: results.filter((isRight) => isRight).length, total: results.length })
    return (
      <QuizBar>
        <Paper className="above-bar" shadow="md">
          <Result quiz={quiz} isRight={results[current]} />
        </Paper>
        <QuizScore score={score} />
        {!quiz.retryIncorrectOfId && <ShareButton message={t('shareScore', { score })} link={shareLink} />}
        <Button key="try-again" onClick={onRetry}>{t('tryAgain')}</Button>
        {getIncorrect(quiz).length > 0 && <Button className="soft-button" onClick={onRetryIncorrect}>{t('retryIncorrect')}</Button>}
        <Button className="soft-button" onClick={onStart}>{t('newQuiz')}</Button>
        <BackToMapButton onQuit={onQuit} />
      </QuizBar>
    )
  }

  return (
    <QuizBar>
      <div className="current-country">
        {t('country')} <span className="current-number">{current + 1}</span>
      </div>
      <CountryNameInput
        key={current}
        value={answers[current]}
        onChange={onAnswer}
        onEnter={() => (isLast ? onSubmit() : onMove(current + 1))}
      />
      <Button key="submit" onClick={onSubmit}>{t('submit')}</Button>
      <QuitButton onQuit={onQuit} />
    </QuizBar>
  )
}
