import { useState, type MouseEvent } from 'react'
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
  const [pointedAt, setPointedAt] = useState<Country | null>(null)
  if (mapScale === 0) return null

  const screenScale = zoom * mapScale
  const isTinyOnWorldMap = (country: Country) => getMapSize(country) * MIN_ZOOM * mapScale < TINY_COUNTRY_MAX_SIZE
  const fitsInRing = (country: Country) => getMapSize(country) * screenScale < TINY_COUNTRY_RING_SIZE
  const tinyCountries = countries.filter((country) => isTinyOnWorldMap(country) && fitsInRing(country))

  const getClosestCountry = (event: MouseEvent, { numberPosition }: Country) => {
    const ring = event.currentTarget.getBoundingClientRect()
    const [ringX, ringY] = projection(numberPosition)!
    const x = ringX + (event.clientX - ring.left - ring.width / 2) / screenScale
    const y = ringY + (event.clientY - ring.top - ring.height / 2) / screenScale
    const getDistance = (country: Country) => {
      const [centreX, centreY] = projection(country.numberPosition)!
      return Math.hypot(centreX - x, centreY - y)
    }
    return countries.toSorted((a, b) => getDistance(a) - getDistance(b))[0]
  }

  return tinyCountries.map((country) => (
    <Marker
      key={country.id}
      className="tiny-country-ring"
      data-testid={`ring-${country.code}`}
      coordinates={country.numberPosition}
      onClick={(event: MouseEvent) => onClick(getClosestCountry(event, country))}
      onMouseMove={(event: MouseEvent) => setPointedAt(getClosestCountry(event, country))}
      onMouseLeave={() => setPointedAt(null)}
    >
      <g transform={`scale(${1 / screenScale})`}>
        <circle className="ring-edge" r={TINY_COUNTRY_RING_SIZE / 2} />
        <circle className={country === pointedAt ? 'ring pointed-at' : 'ring'} r={TINY_COUNTRY_RING_SIZE / 2} />
      </g>
    </Marker>
  ))
}
