import { Marker, useZoomPanContext } from 'react-simple-maps'
import { useMapScale } from '../../hooks/use-map-scale'
import { COUNTRY_NUMBER_SIZE } from '../../settings'
import { getCountryByCountryClassName, type CountryByCountry } from './country-by-country-rules'

const RADIUS = 7
const ANSWER_SPACE = { width: 200, height: 16 }

const CountryNumber = ({ number, answer, mapScale }: { number: number; answer: string; mapScale: number }) => {
  const { k: zoom } = useZoomPanContext()
  return (
    <g transform={`scale(${COUNTRY_NUMBER_SIZE / (2 * RADIUS) / zoom / mapScale}) translate(0, -13)`}>
      <circle r={RADIUS} />
      <text dy="0.35em">{number}</text>
      {answer && (
        <foreignObject x={9} y={-ANSWER_SPACE.height / 2} {...ANSWER_SPACE}>
          <span className="submitted-answer">{answer}</span>
        </foreignObject>
      )}
    </g>
  )
}

type CountryNumbersProps = {
  quiz: CountryByCountry
  onMove: (index: number) => void
}

export const CountryNumbers = ({ quiz, onMove }: CountryNumbersProps) => {
  const mapScale = useMapScale()
  if (mapScale === 0) return null

  const numbered = quiz.countries.map((country, index) => ({ country, index }))
  const currentOnTop = [...numbered.filter(({ index }) => index !== quiz.current), numbered[quiz.current]]

  return currentOnTop.map(({ country, index }) => (
    <Marker
      key={country.id}
      className={`country-number ${getCountryByCountryClassName(quiz, country)}`}
      coordinates={country.numberPosition}
      onClick={() => onMove(index)}
    >
      <CountryNumber
        number={index + 1}
        answer={quiz.results || index !== quiz.current ? quiz.answers[index].trim() : ''}
        mapScale={mapScale}
      />
    </Marker>
  ))
}
