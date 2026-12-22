import { Marker, useZoomPanContext } from 'react-simple-maps'
import type { Country } from './countries/countries'
import { useTranslation } from 'react-i18next'
import { LABEL_GROWTH_WITH_ZOOM, LABEL_MAX_TEXT_SIZE, LABEL_TEXT_SIZE } from './settings'


const CountryName = ({ name }: { name: string }) => {
  const { k: zoom } = useZoomPanContext()
  const size = Math.min(LABEL_TEXT_SIZE * zoom ** LABEL_GROWTH_WITH_ZOOM, LABEL_MAX_TEXT_SIZE)
  return (
    <text transform={`scale(${size / LABEL_TEXT_SIZE / zoom})`} dy="0.35em">
      {name}
    </text>
  )
}

export const CountryNames = ({ countries }: { countries: Country[] }) => {
  const { t } = useTranslation()
  return countries.map((country) => (
    <Marker key={country.id} className="country-name" coordinates={country.numberPosition}>
      <CountryName name={t(country.name, { ns: 'countries' })} />
    </Marker>
  ))
}
