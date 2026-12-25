import type { TourStepProps } from '@mantine/core'
import { countries, type Country } from '../countries/countries'
import { QuizType } from '../quiz/quiz'
import { EXAMPLE_AREA } from './start-practice-with-example'
import { isTouchScreen } from '../utils/is-touch-screen'

export const [AUSTRALIA, NEW_ZEALAND] = ['Australia', 'New Zealand'].map((name) => countries.find((country) => country.name === name)!)

// A step ends when the person does its action, or presses its button. Its title and text are keys in src/strings/.
type TutorialStep = {
  title: string
  text: string
  target?: string
  position?: TourStepProps['position']
  country?: Country
  action?: { event: 'click' | 'contextmenu'; on: string; menuButton?: string }
  button?: string
}

const WELCOME: TutorialStep = { title: 'tutorialWelcomeTitle', text: 'tutorialWelcome', button: 'continue' }

const PICK_AREA: TutorialStep = {
  title: 'tutorialPickAreaTitle',
  text: 'tutorialPickArea',
  target: '[data-area="Oceania"]',
  position: 'top',
  action: { event: 'click', on: '[data-area="Oceania"]' },
}

const CHANGE_QUIZ_TYPE: TutorialStep = {
  title: 'tutorialChangeQuizTypeTitle',
  text: 'tutorialChangeQuizType',
  target: '.quiz-type-button',
  position: 'left',
  action: { event: 'click', on: `[data-option="${QuizType.FindOnMap}"]`, menuButton: '.quiz-type-button' },
}

const START_QUIZ: TutorialStep = {
  title: 'tutorialStartQuizTitle',
  text: 'tutorialStartQuiz',
  target: '.start-button',
  position: 'top-end',
  action: { event: 'click', on: '.start-button' },
}

const FIND_COUNTRY: TutorialStep = {
  title: 'tutorialFindCountryTitle',
  text: 'tutorialFindCountry',
  target: '.tutorial-target',
  position: 'left',
  country: AUSTRALIA,
  action: { event: 'click', on: `[data-testid="${AUSTRALIA.code}"]` },
}

const SEE_LEARNT: TutorialStep = {
  title: 'tutorialSeeLearntTitle',
  text: isTouchScreen() ? 'tutorialSeeLearntAndMissed' : 'tutorialSeeLearnt',
  target: '.results-card',
  position: 'right',
  button: 'next',
}

const BACK_TO_MAP: TutorialStep = {
  title: 'tutorialBackToMapTitle',
  text: 'tutorialBackToMap',
  target: '.back-to-map-button',
  position: 'top',
  action: { event: 'click', on: '.back-to-map-button' },
}

const PRIORITISE: TutorialStep = {
  title: 'tutorialPrioritiseTitle',
  text: 'tutorialPrioritise',
  target: '.tutorial-target',
  position: 'top',
  country: NEW_ZEALAND,
  action: { event: 'contextmenu', on: `[data-testid="${NEW_ZEALAND.code}"]` },
}

const OPEN_LEARNING: TutorialStep = {
  title: 'tutorialOpenLearningTitle',
  text: 'tutorialOpenLearning',
  target: '.learning-button',
  position: 'left',
  action: { event: 'click', on: '.learning-button' },
}

const MASTER_AREA: TutorialStep = {
  title: 'tutorialMasterAreaTitle',
  text: 'tutorialMasterArea',
  target: `.mastery-table [data-area="${EXAMPLE_AREA}"]`,
  position: 'top-start',
  button: 'next',
}

const READY: TutorialStep = {
  title: 'tutorialReadyTitle',
  text: 'tutorialReady',
  button: 'done',
}

export const TUTORIAL_STEPS = [
  WELCOME,
  PICK_AREA,
  CHANGE_QUIZ_TYPE,
  START_QUIZ,
  FIND_COUNTRY,
  SEE_LEARNT,
  BACK_TO_MAP,
  ...(isTouchScreen() ? [] : [PRIORITISE]),
  OPEN_LEARNING,
  MASTER_AREA,
  READY,
]
