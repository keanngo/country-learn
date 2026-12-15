import { Marker, useZoomPanContext } from 'react-simple-maps'
import type { Country } from './countries/countries'

const TEXT_SIZE = 7
const MAX_TEXT_SIZE = 13
const TEXT_GROWTH = 0.3

const CountryName = ({ name }: { name: string }) => {
  const { k: zoom } = useZoomPanContext()
  const size = Math.min(TEXT_SIZE * zoom ** TEXT_GROWTH, MAX_TEXT_SIZE)
  return (
    <text transform={`scale(${size / TEXT_SIZE / zoom})`} dy="0.35em">
      {name}
    </text>
  )
}

export const CountryNames = ({ countries }: { countries: Country[] }) =>
  countries.map((country) => (
    <Marker key={country.id} className="country-name" coordinates={country.numberPosition}>
      <CountryName name={country.name} />
    </Marker>
  ))
