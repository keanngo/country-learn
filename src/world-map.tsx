import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  useZoomPanContext,
  ZoomableGroup,
} from 'react-simple-maps'
import { countriesById, type Country } from './countries'

const WIDTH = 960
const HEIGHT = 640
const MAP_BOTTOM = 930
const CENTER: [number, number] = [0, 44]
const CAPITAL_TRIANGLE = '0,-4 3.5,2 -3.5,2'

const CapitalTriangle = () => {
  const { k: zoom } = useZoomPanContext()
  return <polygon points={CAPITAL_TRIANGLE} transform={`scale(${1 / zoom})`} />
}

type WorldMapProps = {
  hoveredCountry: Country | null
  onHover: (country: Country | null) => void
}

export const WorldMap = ({ hoveredCountry, onHover }: WorldMapProps) => {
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
          maxZoom={100}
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
          {hoveredCountry?.capitals.map((capital) => (
            <Marker key={capital.name} className="capital" coordinates={capital.position}>
              <CapitalTriangle />
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>
    </div>
  )
}
