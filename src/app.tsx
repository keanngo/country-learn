import { useState } from 'react'
import type { Country } from './countries/countries'
import { createQuiz, submitQuiz, type Quiz } from './quiz/quiz'
import { QuizBar } from './quiz/quiz-bar'
import { getQuizClassName, QuizNumbers } from './quiz/quiz-numbers'
import { useCamera } from './use-camera'
import { WorldMap } from './world-map'

export const App = () => {
  // lets have app hold most the state that is passed between components
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const camera = useCamera()

  const isBeingAsked =
    quiz && !quiz.results && hoveredCountry && quiz.countries.includes(hoveredCountry)
  const shownCountry = isBeingAsked ? null : hoveredCountry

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
    <>
      <WorldMap
        camera={camera}
        hoveredCountry={hoveredCountry}
        getCountryClassName={(country) => (quiz ? getQuizClassName(quiz, country) : '')}
        extraMarkers={quiz && <QuizNumbers quiz={quiz} />}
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
      <button
        className="full-map-button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={camera.panToWorld}
      >
        Full map
      </button>
      {quiz ? (
        <QuizBar
          quiz={quiz}
          onMove={moveTo}
          onAnswer={saveAnswer}
          onSubmit={() => setQuiz(submitQuiz(quiz))}
          onStart={startQuiz}
          onQuit={() => setQuiz(null)}
        />
      ) : (
        <div className="quiz-bar">
          <button onClick={startQuiz}>Start quiz</button>
        </div>
      )}
    </>
  )
}
