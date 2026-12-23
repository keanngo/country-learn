import { ActionIcon, Button, Group, Paper, Text, TextInput } from '@mantine/core'
import { useHotkeys } from '@mantine/hooks'
import { useTranslation } from 'react-i18next'
import { getIncorrect, type CountryByCountry } from './country-by-country-rules'
import '../quiz.css'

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
  const { t } = useTranslation()
  const answer = quiz.answers[quiz.current].trim()
  const name = t(quiz.countries[quiz.current].name, { ns: 'countries' })
  return (
    <Text span className="result" w={280} ta="center" c={isRight ? 'green.8' : 'red.8'}>
      {isRight ? '✓' : '✗'} {answer === name ? name : `${answer || t('noAnswer')} → ${name}`}
    </Text>
  )
}

export const CountryByCountryBar = ({ quiz, onMove, onAnswer, onSubmit, onRetry, onRetryIncorrect, onStart, onQuit }: CountryByCountryBarProps) => {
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

  return (
    <Paper className="quiz-bar" shadow="sm" p="sm" radius="md">
      <Group gap="xs" wrap="nowrap">
        {results && (
          <Text span fw={700} className="score">
            {t('score', { right: results.filter((isRight) => isRight).length, total: results.length })}
          </Text>
        )}
        <ActionIcon variant="default" size="lg" aria-label={t('previousCountry')} disabled={isFirst} onClick={() => onMove(current - 1)}>
          ←
        </ActionIcon>
        {results ? (
          <Result quiz={quiz} isRight={results[current]} />
        ) : (
          <TextInput
            key={current}
            w={280}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            aria-label={t('countryName')}
            value={answers[current]}
            onChange={(event) => onAnswer(event.target.value)}
            onKeyDown={(event) => {
              // isComposing: Enter is picking characters in a Chinese input method, not submitting
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
              if (isLast) onSubmit()
              else onMove(current + 1)
            }}
          />
        )}
        <ActionIcon variant="default" size="lg" aria-label={t('nextCountry')} disabled={isLast} onClick={() => onMove(current + 1)}>
          →
        </ActionIcon>
        <Text span c="dimmed" className="progress">
          {t('progress', { current: current + 1, total: answers.length })}
        </Text>
        {results ? (
          <>
            <Button key="try-again" variant="default" onClick={onRetry}>{t('tryAgain')}</Button>
            {getIncorrect(quiz).length > 0 && (
              <Button key="retry-incorrect" variant="default" onClick={onRetryIncorrect}>{t('retryIncorrect')}</Button>
            )}
            <Button key="new-quiz" variant="default" onClick={onStart}>{t('newQuiz')}</Button>
          </>
        ) : (
          <Button key="submit" onClick={onSubmit}>{t('submit')}</Button>
        )}
        <Button variant="default" onClick={onQuit}>{results ? t('backToMap') : t('quit')}</Button>
      </Group>
    </Paper>
  )
}
