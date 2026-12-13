import { useState, type MouseEvent } from 'react'
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  useZoomPanContext,
  ZoomableGroup,
} from 'react-simple-maps'
import { countries, countriesById, type Country } from './countries'

const WIDTH = 960
const HEIGHT = 480
const DOT_RADIUS = 2.7

const dotCountries = countries.filter((country) => country.dot)

const Dot = () => {
  const { k: zoom } = useZoomPanContext()
  return <circle r={DOT_RADIUS / zoom} />
}

type WorldMapProps = {
  selected: Country | null
  onSelect: (country: Country, clickX: number) => void
  onSeaClick: () => void
}

export const WorldMap = ({ selected, onSelect, onSeaClick }: WorldMapProps) => {
  const [hoveredName, setHoveredName] = useState('')

  const placeProps = (name: string, country?: Country) => ({
    className: country && country === selected ? 'place selected' : 'place',
    onMouseEnter: () => setHoveredName(name),
    onMouseLeave: () => setHoveredName(''),
    onClick: (event: MouseEvent) => {
      event.stopPropagation()
      if (country) onSelect(country, event.clientX)
    },
  })

  return (
    <div className="world-map" onClick={onSeaClick}>
      <ComposableMap width={WIDTH} height={HEIGHT}>
        <ZoomableGroup
          maxZoom={20}
          translateExtent={[
            [0, 0],
            [WIDTH, HEIGHT],
          ]}
        >
          <Geographies geography="/world.json">
            {({ geographies }) =>
              geographies.map((geo) => {
                const country = countriesById.get(String(geo.id))
                const name = country?.name ?? geo.properties?.name
                return <Geography key={geo.rsmKey} geography={geo} {...placeProps(name, country)} />
              })
            }
          </Geographies>
          {dotCountries.map((country) => (
            <Marker
              key={country.id}
              coordinates={country.position}
              {...placeProps(country.name, country)}
            >
              <Dot />
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>
      {hoveredName && <div className="hovered-name">{hoveredName}</div>}
    </div>
  )
}
