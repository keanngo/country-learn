import { createContext, useContext } from 'react'
import type { Country } from '../countries/countries'

type TutorialValue = {
  startTutorial: () => void
  // null when the tutorial is not running
  practiceCountries: Country[] | null
  highlightedCountry?: Country
}

export const TutorialContext = createContext<TutorialValue>({ startTutorial: () => {}, practiceCountries: null })

export const useTutorial = () => useContext(TutorialContext)
