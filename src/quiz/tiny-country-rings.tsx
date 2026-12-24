import { Marker, useZoomPanContext } from 'react-simple-maps'
import type { Country } from '../countries/countries'
import { MIN_ZOOM, projection } from '../hooks/use-camera'
import { useMapScale } from '../hooks/use-map-scale'
import { TINY_COUNTRY_MAX_SIZE, TINY_COUNTRY_RING_SIZE } from '../settings'

const getMapSize = ({ mainLand: [west, south, east, north] }: Country) => {
  const [left, top] = projection([west, north])!
  const [right, bottom] = projection([east, south])!
  return Math.max(right - left, bottom - top)
}

type TinyCountryRingsProps = {
  countries: Country[]
  onClick: (country: Country) => void
}

export const TinyCountryRings = ({ countries, onClick }: TinyCountryRingsProps) => {
  const { k: zoom } = useZoomPanContext()
  const mapScale = useMapScale()
  if (mapScale === 0) return null

  const screenScale = zoom * mapScale
  const isTinyOnWorldMap = (country: Country) => getMapSize(country) * MIN_ZOOM * mapScale < TINY_COUNTRY_MAX_SIZE
  const fitsInRing = (country: Country) => getMapSize(country) * screenScale < TINY_COUNTRY_RING_SIZE
  const tinyCountries = countries.filter((country) => isTinyOnWorldMap(country) && fitsInRing(country))

  return tinyCountries.map((country) => (
    <Marker
      key={country.id}
      className="tiny-country-ring"
      data-testid={`ring-${country.code}`}
      coordinates={country.numberPosition}
      onClick={() => onClick(country)}
    >
      <g transform={`scale(${1 / screenScale})`}>
        <circle className="ring-edge" r={TINY_COUNTRY_RING_SIZE / 2} />
        <circle className="ring" r={TINY_COUNTRY_RING_SIZE / 2} />
      </g>
    </Marker>
  ))
}
