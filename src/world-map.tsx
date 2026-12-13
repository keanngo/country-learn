import { useRef, useState } from 'react'
import { interpolateZoom } from 'd3-interpolate'
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  useZoomPanContext,
  ZoomableGroup,
} from 'react-simple-maps'
import type { GeoProjection } from 'd3-geo'
import { countriesById, type Country } from './countries'

const WIDTH = 960
const HEIGHT = 640
const MAP_BOTTOM = 930
const EDGE_SPACE = 50
const CENTER: [number, number] = [0, 44]
const SCREEN_FILL = 0.75
const MAX_CLICK_ZOOM = 40
const CAMERA_PAN_MS = 1500
const CAPITAL_TRIANGLE = '0,-4 3.5,2 -3.5,2'

const CapitalTriangle = () => {
  const { k: zoom } = useZoomPanContext()
  return <polygon points={CAPITAL_TRIANGLE} transform={`scale(${1 / zoom})`} />
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const easeInOut = (progress: number) => progress * progress * (3 - 2 * progress)

const getCountryView = ({ bounds }: Country, projection: GeoProjection) => {
  const [west, south, east, north] = bounds
  const [left, top] = projection([west, north])!
  const [right, bottom] = projection([east, south])!
  const fitZoom = Math.min(
    (WIDTH * SCREEN_FILL) / (right - left),
    (HEIGHT * SCREEN_FILL) / (bottom - top),
  )
  const zoom = clamp(fitZoom, 1, MAX_CLICK_ZOOM)
  const halfWidth = WIDTH / 2 / zoom
  const halfHeight = HEIGHT / 2 / zoom
  const x = clamp((left + right) / 2, halfWidth - EDGE_SPACE, WIDTH + EDGE_SPACE - halfWidth)
  const y = clamp((top + bottom) / 2, halfHeight, MAP_BOTTOM - halfHeight)
  return { center: projection.invert!([x, y])!, zoom }
}

type WorldMapProps = {
  hoveredCountry: Country | null
  onHover: (country: Country | null) => void
}

export const WorldMap = ({ hoveredCountry, onHover }: WorldMapProps) => {
  const [view, setView] = useState({ center: CENTER, zoom: 1 })

  const [isCameraPanning, setIsCameraPanning] = useState(false)
  const cameraPan = useRef(0)

  const stopCameraPan = () => {
    cancelAnimationFrame(cameraPan.current)
    setIsCameraPanning(false)
  }

  const panCameraTo = (country: Country, projection: GeoProjection) => {
    const toCamera = ({ center, zoom }: typeof view): [number, number, number] => {
      const [x, y] = projection(center)!
      return [x, y, WIDTH / zoom]
    }
    const getCamera = interpolateZoom(toCamera(view), toCamera(getCountryView(country, projection)))
    const start = performance.now()

    const moveCamera = (now: number) => {
      const progress = clamp((now - start) / CAMERA_PAN_MS, 0, 1)
      const [x, y, width] = getCamera(easeInOut(progress))
      setView({ center: projection.invert!([x, y])!, zoom: Math.max(WIDTH / width, 1) })
      if (progress < 1) cameraPan.current = requestAnimationFrame(moveCamera)
      else setIsCameraPanning(false)
    }
    setIsCameraPanning(true)
    cameraPan.current = requestAnimationFrame(moveCamera)
  }

  const countryProps = (country: Country) => ({
    className: 'country',
    'data-testid': country.code,
    onMouseEnter: () => onHover(country),
    onMouseLeave: () => onHover(null),
  })

  return (
    <div className={isCameraPanning ? 'world-map camera-panning' : 'world-map'}>
      <ComposableMap
        width={WIDTH}
        height={HEIGHT}
        projection="geoMercator"
        projectionConfig={{ center: CENTER }}
      >
        <ZoomableGroup
          center={view.center}
          zoom={view.zoom}
          onMoveStart={stopCameraPan}
          onMoveEnd={({ coordinates, zoom }) => setView({ center: coordinates!, zoom: zoom! })}
          maxZoom={100}
          translateExtent={[
            [-EDGE_SPACE, 0],
            [WIDTH + EDGE_SPACE, MAP_BOTTOM],
          ]}
        >
          <Geographies geography="/world.json">
            {({ geographies, projection }) =>
              geographies.map((geo) => {
                const country = countriesById.get(String(geo.id))
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    {...(country && countryProps(country))}
                    onClick={() => country && panCameraTo(country, projection)}
                    onContextMenu={(event) => {
                      if (!country) return
                      event.preventDefault()
                      setView(getCountryView(country, projection))
                    }}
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
