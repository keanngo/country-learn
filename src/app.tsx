import { useState } from 'react'
import { continents, regions, type Country } from './countries/countries'
import { CountryNames } from './country-names'
import {
  createCountryByCountry,
  createCountryByCountryRetryIncorrect,
  retryCountryByCountry,
  submitCountryByCountry,
  type CountryByCountry,
} from './quiz/country-by-country'
import { CountryFilters, DEFAULT_FILTERS, getMatchingCountries, type Filters } from './country-filters'
import { CountryByCountryBar } from './quiz/country-by-country-bar'
import { NameThemAllBar } from './quiz/name-them-all-bar'
import {
  createNameThemAll,
  createNameThemAllRetryIncorrect,
  findGuessedCountry,
  getNameThemAllClassName,
  getUnnamed,
  giveUp,
  nameCountry,
  retryNameThemAll,
  GuessResult,
  type NameThemAll,
} from './quiz/name-them-all'
import { CountryNumbers, getCountryByCountryClassName } from './quiz/country-numbers'
import { saveQuiz } from './quiz/quiz-history'
import { LearningPopup } from './quiz/learning-popup'
import { cycleMark, getMark, loadMarks, Mark, storeMarks, type Marks } from './marks'
import { DEFAULT_QUIZ_SIZE } from './settings'
import { NoteLayer } from './map-notes'
import { useNotes } from './hooks/use-notes'
import { useCamera } from './hooks/use-camera'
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
  const [countryByCountry, setCountryByCountry] = useState<CountryByCountry | null>(null)
  const [nameThemAll, setNameThemAll] = useState<NameThemAll | null>(null)
  const [isShowingNames, setIsShowingNames] = useState(true)
  const [isShowingCountryPanel, setIsShowingCountryPanel] = useState(true)
  const [isShowingHoverDuringQuiz, setIsShowingHoverDuringQuiz] = useState(false)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [quizSize, setQuizSize] = useState(String(DEFAULT_QUIZ_SIZE))
  const [isViewingLearning, setIsViewingLearning] = useState(false)
  const [marks, setMarks] = useState(loadMarks)
  const notes = useNotes()
  const camera = useCamera()

  const isQuizzing = countryByCountry !== null || nameThemAll !== null
  const isBeingAsked =
    hoveredCountry &&
    ((countryByCountry && !countryByCountry.results && countryByCountry.countries.includes(hoveredCountry)) ||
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
    else setCountryByCountry(createCountryByCountry(matchingCountries, size, marks))
    panToArea(filters)
  }

  const submit = () => {
    const submitted = submitCountryByCountry(countryByCountry!)
    setCountryByCountry(submitted)
    const isRight = submitted.results!
    const rightCountries = submitted.countries.filter((_, index) => isRight[index])
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.CountryByCountry], filters, submitted, rightCountries)
  }

  const endNameThemAllQuiz = (nameThemAllQuiz: NameThemAll) => {
    setNameThemAll(nameThemAllQuiz)
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.NameThemAll], filters, nameThemAllQuiz, nameThemAllQuiz.named)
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

  const getCountryClassName = (country: Country) => {
    if (countryByCountry) return getCountryByCountryClassName(countryByCountry, country)
    if (nameThemAll) return getNameThemAllClassName(nameThemAll, country)
    const mark = getMark(marks, country)
    return mark === Mark.None ? '' : mark
  }

  const changeMarks = (next: Marks) => {
    storeMarks(next)
    setMarks(next)
  }

  const rightClickCountry = (country: Country) => {
    if (!isQuizzing) changeMarks(cycleMark(marks, country))
  }

  const getQuizLayer = () => {
    if (countryByCountry) return <CountryNumbers quiz={countryByCountry} />
    if (nameThemAll)
      return <CountryNames countries={nameThemAll.isOver ? nameThemAll.countries : nameThemAll.named} />
  }

  const moveTo = (index: number) => {
    setCountryByCountry({ ...countryByCountry!, current: index })
  }

  const saveAnswer = (answer: string) =>
    setCountryByCountry({
      ...countryByCountry!,
      answers: countryByCountry!.answers.with(countryByCountry!.current, answer),
    })

  const clickCountry = (country: Country) => {
    if (!countryByCountry) camera.panTo(country)
    else if (countryByCountry.countries.includes(country)) moveTo(countryByCountry.countries.indexOf(country))
  }

  return (
    <div className="app">
      <div className="rotate-phone">Turn your phone sideways</div>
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
        <button disabled={isQuizzing || !canStartQuiz} onClick={startQuiz}>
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
        <label>
          <input
            type="checkbox"
            checked={isShowingHoverDuringQuiz}
            onChange={(event) => setIsShowingHoverDuringQuiz(event.target.checked)}
          />
          Show hover during quiz
        </label>
        <label>
          <input
            type="checkbox"
            checked={notes.isShowing}
            disabled={isQuizzing}
            onChange={(event) => notes.changeIsShowing(event.target.checked)}
          />
          Show notes
        </label>
        <div className="mark-legend">
          Right-click a country
          <div className="mark-legend-row">
            <span>
              <span className="mark-swatch prioritise" /> Prioritise
            </span>
            <span>
              <span className="mark-swatch learnt" /> Learnt
            </span>
            <span>
              <span className="mark-swatch" /> Normal
            </span>
          </div>
        </div>
        <button
          className="add-note"
          aria-pressed={notes.isPlacing}
          disabled={!notes.isShowing}
          onClick={notes.togglePlacing}
        >
          Add note
        </button>
        <button className="view-learning" disabled={isQuizzing} onClick={() => setIsViewingLearning(true)}>
          View learning
        </button>
      </nav>
      {isViewingLearning && (
        <LearningPopup
          marks={marks}
          notes={notes.notes}
          onMarksChange={changeMarks}
          onNotesChange={notes.change}
          onClose={() => setIsViewingLearning(false)}
        />
      )}
      <main
        className={countryByCountry && !isShowingHoverDuringQuiz ? 'map-area hiding-hover' : 'map-area'}
        onContextMenu={(event) => event.preventDefault()}
      >
        <WorldMap
          camera={camera}
          hoveredCountry={hoveredCountry}
          getCountryClassName={getCountryClassName}
          layers={
            <>
              {getQuizLayer()}
              {!isQuizzing && isShowingNames && <CountryNames countries={matchingCountries} />}
              <NoteLayer notes={notes} />
            </>
          }
          onHover={setHoveredCountry}
          onClick={clickCountry}
          onRightClick={rightClickCountry}
        />
        <small className="credits">
          Data: <a href="https://github.com/mledoze/countries">world-countries</a> (
          <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>),{' '}
          <a href="https://www.naturalearthdata.com">Natural Earth</a>,{' '}
          <a href="https://data.worldbank.org/indicator/SP.POP.TOTL">World Bank</a> (
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)
        </small>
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
        {countryByCountry && (
          <CountryByCountryBar
            quiz={countryByCountry}
            onMove={moveTo}
            onAnswer={saveAnswer}
            onSubmit={submit}
            onRetry={() => {
              setCountryByCountry(retryCountryByCountry(countryByCountry))
              panToArea(filters)
            }}
            onRetryIncorrect={() => {
              setCountryByCountry(createCountryByCountryRetryIncorrect(countryByCountry))
              panToArea(filters)
            }}
            onStart={startQuiz}
            onQuit={() => setCountryByCountry(null)}
          />
        )}
        {nameThemAll && (
          <NameThemAllBar
            quiz={nameThemAll}
            onGuess={guessCountry}
            onGiveUp={() => endNameThemAllQuiz(giveUp(nameThemAll))}
            onTryAgain={() => {
              setNameThemAll(retryNameThemAll(nameThemAll))
              panToArea(filters)
            }}
            onRetryIncorrect={() => {
              setNameThemAll(createNameThemAllRetryIncorrect(nameThemAll))
              panToArea(filters)
            }}
            onQuit={() => setNameThemAll(null)}
          />
        )}
      </main>
    </div>
  )
}
