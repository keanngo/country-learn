import { Fragment, useState, type ReactNode } from 'react'
import { loadMarks } from '../marks'
import { loadNotes } from '../notes'
import { loadQuizHistory } from '../quiz/quiz-history'
import { endPractice } from '../storage'
import { startPracticeWithExample } from './start-practice-with-example'
import { Tutorial } from './tutorial'
import { AUSTRALIA, TUTORIAL_STEPS } from './tutorial-steps'
import { TutorialContext } from './use-tutorial'

const STORAGE_KEY = 'tutorial-seen'

const PRACTICE_COUNTRIES = [AUSTRALIA]

const isNewPerson =
  window.location.search === '' &&
  localStorage.getItem(STORAGE_KEY) === null &&
  [loadMarks(), loadNotes(), loadQuizHistory()].every((saved) => Object.keys(saved).length === 0)

if (isNewPerson) startPracticeWithExample()

// Changing the key opens a fresh copy of the app, which saves to practice storage while the tutorial runs.
export const TutorialProvider = ({ children }: { children: ReactNode }) => {
  const [isRunning, setIsRunning] = useState(isNewPerson)
  const [step, setStep] = useState(0)

  const startTutorial = () => {
    startPracticeWithExample()
    setStep(0)
    setIsRunning(true)
  }

  const stopTutorial = () => {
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
      {isRunning && <Tutorial step={step} onNext={() => setStep(step + 1)} onClose={stopTutorial} />}
    </TutorialContext>
  )
}
