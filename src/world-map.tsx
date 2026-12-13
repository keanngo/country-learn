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
const HEIGHT = 640
const MAP_BOTTOM = 930
const CENTER: [number, number] = [0, 44]
const DOT_RADIUS = 2.7

const dotCountries = countries.filter((country) => country.dot)

const Dot = () => {
  const { k: zoom } = useZoomPanContext()
  return <circle r={DOT_RADIUS / zoom} />
}

type WorldMapProps = {
  onHover: (country: Country | null) => void
}

export const WorldMap = ({ onHover }: WorldMapProps) => {
  const countryProps = (country: Country) => ({
    className: 'country',
    onMouseEnter: () => onHover(country),
    onMouseLeave: () => onHover(null),
  })

  return (
    <div className="world-map">
      <ComposableMap
        width={WIDTH}
        height={HEIGHT}
        projection="geoMercator"
        projectionConfig={{ center: CENTER }}
      >
        <ZoomableGroup
          center={CENTER}
          maxZoom={20}
          translateExtent={[
            [0, 0],
            [WIDTH, MAP_BOTTOM],
          ]}
        >
          <Geographies geography="/world.json">
            {({ geographies }) =>
              geographies.map((geo) => {
                const country = countriesById.get(String(geo.id))
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    {...(country && countryProps(country))}
                  />
                )
              })
            }
          </Geographies>
          {dotCountries.map((country) => (
            <Marker
              key={country.id}
              coordinates={country.position}
              {...countryProps(country)}
            >
              <Dot />
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>
    </div>
  )
}
