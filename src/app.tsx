import { useState } from 'react'
import { Code, Modal } from '@mantine/core'
import { continents, regions, type Country } from './countries/countries'
import { CountryNames } from './country-names'
import { createQuiz, DEFAULT_QUIZ_SIZE, retryQuiz, submitQuiz, type Quiz } from './quiz/quiz'
import { CountryFilters, DEFAULT_FILTERS, getMatchingCountries, type Filters } from './country-filters'
import { QuizBar } from './quiz/quiz-bar'
import { NameThemAllBar } from './quiz/name-them-all-bar'
import {
  createNameThemAll,
  findGuessedCountry,
  getNameThemAllClassName,
  getUnnamed,
  giveUp,
  nameCountry,
  GuessResult,
  type NameThemAll,
} from './quiz/name-them-all'
import { getQuizClassName, QuizNumbers } from './quiz/quiz-numbers'
import { clearQuizHistory, loadQuizHistory, saveQuiz, type QuizRecord } from './quiz/quiz-history'
import { useCamera } from './use-camera'
import { WorldMap } from './world-map'

const QuizType = {
  CountryByCountry: 'country-by-country',
  NameThemAll: 'name-them-all',
} as const

type QuizType = (typeof QuizType)[keyof typeof QuizType]

const QUIZ_TYPE_NAMES: Record<QuizType, string> = {
  [QuizType.CountryByCountry]: 'Country by country',
  [QuizType.NameThemAll]: 'Name them all',
}

export const App = () => {
  // lets have app hold most the state that is passed between components
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)
  const [quizType, setQuizType] = useState<QuizType>(QuizType.CountryByCountry)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [nameThemAll, setNameThemAll] = useState<NameThemAll | null>(null)
  const [isShowingNames, setIsShowingNames] = useState(true)
  const [isShowingCountryPanel, setIsShowingCountryPanel] = useState(true)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [quizSize, setQuizSize] = useState(String(DEFAULT_QUIZ_SIZE))
  const [quizHistory, setQuizHistory] = useState<QuizRecord[] | null>(null)
  const camera = useCamera()

  const isQuizzing = quiz !== null || nameThemAll !== null
  const isBeingAsked =
    hoveredCountry &&
    ((quiz && !quiz.results && quiz.countries.includes(hoveredCountry)) ||
      (nameThemAll && !nameThemAll.isOver && getUnnamed(nameThemAll).includes(hoveredCountry)))
  const shownCountry = isBeingAsked ? null : hoveredCountry

  const matchingCountries = getMatchingCountries(filters)
  const size = Number(quizSize)
  const canStartQuiz =
    quizType === QuizType.NameThemAll
      ? matchingCountries.length > 0
      : Number.isInteger(size) && size >= 1 && size <= matchingCountries.length

  const panToArea = ({ continent, region }: Filters) => {
    const picked =
      regions.find(({ name }) => name === region) ?? continents.find(({ name }) => name === continent)
    if (picked) camera.panToBox(picked.bounds)
    else camera.panToWorld()
  }

  const changeFilters = (next: Filters) => {
    if (next.continent !== filters.continent || next.region !== filters.region) panToArea(next)
    setFilters(next)
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    camera.panToWorld()
    setQuizSize(String(DEFAULT_QUIZ_SIZE))
  }

  const startQuiz = () => {
    if (quizType === QuizType.NameThemAll) setNameThemAll(createNameThemAll(matchingCountries))
    else setQuiz(createQuiz(matchingCountries, size))
    panToArea(filters)
  }

  const submit = () => {
    const submitted = submitQuiz(quiz!)
    setQuiz(submitted)
    const isRight = submitted.results!
    const rightCountries = submitted.countries.filter((_, index) => isRight[index])
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.CountryByCountry], filters, submitted.countries, rightCountries)
  }

  const endNameThemAllQuiz = (ended: NameThemAll) => {
    setNameThemAll(ended)
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.NameThemAll], filters, ended.countries, ended.named)
  }

  const guessCountry = (guess: string): GuessResult => {
    const country = findGuessedCountry(getUnnamed(nameThemAll!), guess)
    if (country) {
      const named = nameCountry(nameThemAll!, country)
      if (named.isOver) endNameThemAllQuiz(named)
      else setNameThemAll(named)
      return GuessResult.Right
    }
    return findGuessedCountry(nameThemAll!.named, guess) ? GuessResult.AlreadyNamed : GuessResult.Wrong
  }

  const deleteAllQuizzes = () => {
    if (!window.confirm('Delete all quizzes?')) return
    clearQuizHistory()
    setQuizHistory([])
  }

  const getCountryClassName = (country: Country) => {
    if (quiz) return getQuizClassName(quiz, country)
    if (nameThemAll) return getNameThemAllClassName(nameThemAll, country)
    return ''
  }

  const getExtraMarkers = () => {
    if (quiz) return <QuizNumbers quiz={quiz} />
    if (nameThemAll)
      return <CountryNames countries={nameThemAll.isOver ? nameThemAll.countries : nameThemAll.named} />
    return isShowingNames && <CountryNames countries={matchingCountries} />
  }

  const moveTo = (index: number) => {
    setQuiz({ ...quiz!, current: index })
    camera.panTo(quiz!.countries[index])
  }

  const saveAnswer = (answer: string) =>
    setQuiz({ ...quiz!, answers: quiz!.answers.with(quiz!.current, answer) })

  const clickCountry = (country: Country) => {
    if (quiz?.countries.includes(country)) moveTo(quiz.countries.indexOf(country))
    else camera.panTo(country)
  }

  return (
    <div className="app">
      <nav className="sidebar">
        <label className="quiz-type">
          Quiz type
          <select
            value={quizType}
            disabled={isQuizzing}
            onChange={(event) => setQuizType(event.target.value as QuizType)}
          >
            {Object.values(QuizType).map((type) => (
              <option key={type} value={type}>
                {QUIZ_TYPE_NAMES[type]}
              </option>
            ))}
          </select>
        </label>
        <button disabled={!canStartQuiz} onClick={startQuiz}>
          Start quiz
        </button>
        {quizType === QuizType.CountryByCountry && (
          <label className="quiz-size">
            Countries in quiz
            <input
              type="number"
              min={1}
              max={matchingCountries.length}
              value={quizSize}
              disabled={isQuizzing}
              onChange={(event) => setQuizSize(event.target.value)}
            />
          </label>
        )}
        <CountryFilters
          filters={filters}
          matchCount={matchingCountries.length}
          disabled={isQuizzing}
          onChange={changeFilters}
          onReset={resetFilters}
        />
        <hr />
        <label>
          <input
            type="checkbox"
            checked={isShowingNames}
            disabled={isQuizzing}
            onChange={(event) => setIsShowingNames(event.target.checked)}
          />
          Show labels
        </label>
        <label>
          <input
            type="checkbox"
            checked={isShowingCountryPanel}
            onChange={(event) => setIsShowingCountryPanel(event.target.checked)}
          />
          Show country panel
        </label>
        <button className="view-quizzes" disabled={isQuizzing} onClick={() => setQuizHistory(loadQuizHistory())}>
          View quizzes
        </button>
      </nav>
      <Modal
        opened={quizHistory !== null}
        onClose={() => setQuizHistory(null)}
        title={
          <>
            Quizzes
            <button className="delete-quizzes" onClick={deleteAllQuizzes}>
              Remove <span>🗑</span>
            </button>
          </>
        }
        size="lg"
      >
        <Code block>{JSON.stringify(quizHistory, null, 2)}</Code>
      </Modal>
      <main className="map-area">
        <WorldMap
          camera={camera}
          hoveredCountry={hoveredCountry}
          getCountryClassName={getCountryClassName}
          extraMarkers={getExtraMarkers()}
          onHover={setHoveredCountry}
          onClick={clickCountry}
        />
        {isShowingCountryPanel && shownCountry && (
          <div className="country-panel">
            <span className={`fi fi-${shownCountry.code.toLowerCase()}`} />
            <div>
              <div>{shownCountry.name}</div>
             {/* some countries have more than one capital */}
              <small>{shownCountry.capitals.map((capital) => capital.name).join(', ')}</small>
            </div>
          </div>
        )}
        {quiz && (
          <QuizBar
            quiz={quiz}
            onMove={moveTo}
            onAnswer={saveAnswer}
            onSubmit={submit}
            onRetry={() => {
              setQuiz(retryQuiz(quiz))
              panToArea(filters)
            }}
            onStart={startQuiz}
            onQuit={() => setQuiz(null)}
          />
        )}
        {nameThemAll && (
          <NameThemAllBar
            quiz={nameThemAll}
            onGuess={guessCountry}
            onGiveUp={() => endNameThemAllQuiz(giveUp(nameThemAll))}
            onStart={startQuiz}
            onQuit={() => setNameThemAll(null)}
          />
        )}
      </main>
    </div>
  )
}
