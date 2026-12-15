import { useState } from 'react'
import { continents, type Continent, type Country } from './countries/countries'
import { CountryNames } from './country-names'
import { createQuiz, DEFAULT_QUIZ_SIZE, submitQuiz, type Quiz } from './quiz/quiz'
import { CountryFilters, DEFAULT_FILTERS, getMatchingCountries, type Filters } from './country-filters'
import { QuizBar } from './quiz/quiz-bar'
import { getQuizClassName, QuizNumbers } from './quiz/quiz-numbers'
import { useCamera } from './use-camera'
import { WorldMap } from './world-map'

export const App = () => {
  // lets have app hold most the state that is passed between components
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [isShowingNames, setIsShowingNames] = useState(true)
  const [isShowingCountryPanel, setIsShowingCountryPanel] = useState(true)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [quizSize, setQuizSize] = useState(String(DEFAULT_QUIZ_SIZE))
  const camera = useCamera()

  const isBeingAsked =
    quiz && !quiz.results && hoveredCountry && quiz.countries.includes(hoveredCountry)
  const shownCountry = isBeingAsked ? null : hoveredCountry

  const matchingCountries = getMatchingCountries(filters)
  const size = Number(quizSize)
  const canStartQuiz = Number.isInteger(size) && size >= 1 && size <= matchingCountries.length

  const panToContinent = (name: Continent | '') => {
    const picked = continents.find((continent) => continent.name === name)
    if (picked) camera.panToBox(picked.bounds)
    else camera.panToWorld()
  }

  const changeFilters = (next: Filters) => {
    if (next.continent !== filters.continent) panToContinent(next.continent)
    setFilters(next)
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    camera.panToWorld()
    setQuizSize(String(DEFAULT_QUIZ_SIZE))
  }

  const startQuiz = () => {
    setQuiz(createQuiz(matchingCountries, size))
    panToContinent(filters.continent)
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
        <button disabled={!canStartQuiz} onClick={startQuiz}>
          Start quiz
        </button>
        <label className="quiz-size">
          Countries in quiz
          <input
            type="number"
            min={1}
            max={matchingCountries.length}
            value={quizSize}
            disabled={quiz !== null}
            onChange={(event) => setQuizSize(event.target.value)}
          />
        </label>
        <CountryFilters
          filters={filters}
          matchCount={matchingCountries.length}
          disabled={quiz !== null}
          onChange={changeFilters}
          onReset={resetFilters}
        />
        <hr />
        <label>
          <input
            type="checkbox"
            checked={isShowingNames}
            disabled={quiz !== null}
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
      </nav>
      <main className="map-area">
        <WorldMap
          camera={camera}
          hoveredCountry={hoveredCountry}
          getCountryClassName={(country) => (quiz ? getQuizClassName(quiz, country) : '')}
          extraMarkers={
            quiz ? <QuizNumbers quiz={quiz} /> : isShowingNames && <CountryNames countries={matchingCountries} />
          }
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
            onSubmit={() => setQuiz(submitQuiz(quiz))}
            onStart={startQuiz}
            onQuit={() => setQuiz(null)}
          />
        )}
      </main>
    </div>
  )
}
