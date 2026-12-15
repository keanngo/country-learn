import { useState } from 'react'
import { continents, type Continent, type Country } from './countries/countries'
import { CountryNames } from './country-names'
import { createQuiz, submitQuiz, type Quiz } from './quiz/quiz'
import { QuizBar } from './quiz/quiz-bar'
import { getQuizClassName, QuizNumbers } from './quiz/quiz-numbers'
import { useCamera } from './use-camera'
import { WorldMap } from './world-map'

export const App = () => {
  // lets have app hold most the state that is passed between components
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [isShowingNames, setIsShowingNames] = useState(true)
  const [continent, setContinent] = useState<Continent | ''>('')
  const camera = useCamera()

  const isBeingAsked =
    quiz && !quiz.results && hoveredCountry && quiz.countries.includes(hoveredCountry)
  const shownCountry = isBeingAsked ? null : hoveredCountry

  const pickContinent = (name: Continent | '') => {
    setContinent(name)
    const picked = continents.find((continent) => continent.name === name)
    if (picked) camera.panToBox(picked.bounds)
    else camera.panToWorld()
  }

  const startQuiz = () => {
    setQuiz(createQuiz())
    camera.panToWorld()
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
        <button onClick={startQuiz}>Start quiz</button>
        <label>
          <input
            type="checkbox"
            checked={isShowingNames}
            disabled={quiz !== null}
            onChange={(event) => setIsShowingNames(event.target.checked)}
          />
          Show labels
        </label>
        <select
          aria-label="Continent"
          value={continent}
          disabled={quiz !== null}
          onChange={(event) => pickContinent(event.target.value as Continent | '')}
        >
          <option value="">World</option>
          {continents.map(({ name }) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </nav>
      <main className="map-area">
        <WorldMap
          camera={camera}
          hoveredCountry={hoveredCountry}
          getCountryClassName={(country) => (quiz ? getQuizClassName(quiz, country) : '')}
          extraMarkers={
            quiz ? <QuizNumbers quiz={quiz} /> : isShowingNames && <CountryNames />
          }
          onHover={setHoveredCountry}
          onClick={clickCountry}
        />
        {shownCountry && (
          <div className="country-label">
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
