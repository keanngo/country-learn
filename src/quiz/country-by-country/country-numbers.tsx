import { Marker, useZoomPanContext } from 'react-simple-maps'
import type { Country } from '../../countries/countries'
import type { CountryByCountry } from './country-by-country-rules'

export const getCountryByCountryClassName = (quiz: CountryByCountry, country: Country) => {
  const index = quiz.countries.indexOf(country)
  if (index === -1) return ''
  const isAnswered = !quiz.results && quiz.answers[index].trim() !== ''
  return `asked ${index === quiz.current ? 'current' : ''} ${isAnswered ? 'answered' : ''} ${quiz.results?.[index] ? 'correct' : ''}`
}

const CountryQuizNumber = ({ number }: { number: number }) => {
  const { k: zoom } = useZoomPanContext()
  return (
    <g transform={`scale(${1 / zoom}) translate(0, -13)`}>
      <circle r={7} />
      <text dy="0.35em">{number}</text>
    </g>
  )
}

export const CountryNumbers = ({ quiz }: { quiz: CountryByCountry }) =>
  quiz.countries.map((country, index) => (
    <Marker
      key={country.id}
      className={`country-number ${getCountryByCountryClassName(quiz, country)}`}
      coordinates={country.numberPosition}
    >
      <CountryQuizNumber number={index + 1} />
    </Marker>
  ))
