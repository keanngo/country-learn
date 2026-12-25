import type { ReactNode } from 'react'
import { Button, Paper, TextInput } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import './quiz.css'

export const QuizBar = ({ children }: { children: ReactNode }) => (
  <Paper className="quiz-bar" shadow="md">
    {children}
  </Paper>
)

export const QuizScore = ({ score, best }: { score: string; best?: string }) => (
  <div className="quiz-score">
    <div className="score">{score}</div>
    {best && <div className="best">{best}</div>}
  </div>
)

type CountryNameInputProps = {
  value: string
  isWrong?: boolean
  readOnly?: boolean
  onChange: (value: string) => void
  onEnter: () => void
  onAnimationEnd?: () => void
}

export const CountryNameInput = ({ value, isWrong, readOnly, onChange, onEnter, onAnimationEnd }: CountryNameInputProps) => {
  const { t } = useTranslation()
  return (
    <TextInput
      className={isWrong ? 'country-name-input wrong' : 'country-name-input'}
      autoFocus
      autoComplete="off"
      spellCheck={false}
      aria-label={t('countryName')}
      readOnly={readOnly}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        // isComposing: Enter is picking characters in a Chinese input method, not submitting
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) onEnter()
      }}
      onAnimationEnd={onAnimationEnd}
    />
  )
}

export const QuitButton = ({ onQuit }: { onQuit: () => void }) => {
  const { t } = useTranslation()
  const confirmQuit = () => {
    if (window.confirm(t('confirmQuit'))) onQuit()
  }
  return (
    <Button className="soft-button" onClick={confirmQuit}>
      {t('quit')}
    </Button>
  )
}

export const BackToMapButton = ({ onQuit }: { onQuit: () => void }) => {
  const { t } = useTranslation()
  return (
    <Button className="soft-button back-to-map-button" onClick={onQuit}>
      {t('backToMap')}
    </Button>
  )
}
