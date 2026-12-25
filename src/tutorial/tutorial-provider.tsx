import { Fragment, useState, type ReactNode } from 'react'
import { loadMarks } from '../marks'
import { loadNotes } from '../notes'
import { loadQuizHistory } from '../quiz/quiz-history'
import { endPractice, startPractice } from '../storage'
import { Tutorial } from './tutorial'
import { AUSTRALIA, TUTORIAL_STEPS } from './tutorial-steps'
import { TutorialContext } from './use-tutorial'

const STORAGE_KEY = 'tutorial-seen'
const WELCOME_STEP = 0
const PICK_AREA_STEP = 1

const PRACTICE_COUNTRIES = [AUSTRALIA]

const isNewPerson = () =>
  window.location.search === '' &&
  localStorage.getItem(STORAGE_KEY) === null &&
  [loadMarks(), loadNotes(), loadQuizHistory()].every((saved) => Object.keys(saved).length === 0)

const startForNewPerson = () => {
  const isNew = isNewPerson()
  if (isNew) startPractice()
  return isNew
}

// Changing the key opens a fresh copy of the app, which saves to practice storage while the tutorial runs.
export const TutorialProvider = ({ children }: { children: ReactNode }) => {
  const [isRunning, setIsRunning] = useState(startForNewPerson)
  const [step, setStep] = useState(WELCOME_STEP)

  const startTutorial = () => {
    startPractice()
    setStep(PICK_AREA_STEP)
    setIsRunning(true)
  }

  const close = () => {
    localStorage.setItem(STORAGE_KEY, 'true')
    endPractice()
    setIsRunning(false)
  }

  const value = {
    startTutorial,
    practiceCountries: isRunning ? PRACTICE_COUNTRIES : null,
    highlightedCountry: isRunning ? TUTORIAL_STEPS[step].country : undefined,
  }

  return (
    <TutorialContext value={value}>
      <Fragment key={isRunning ? 'practice' : 'app'}>{children}</Fragment>
      {isRunning && <Tutorial step={step} onNext={() => setStep(step + 1)} onClose={close} />}
    </TutorialContext>
  )
}
