import type { ReactNode } from 'react'
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  useZoomPanContext,
  ZoomableGroup,
} from 'react-simple-maps'
import { countriesById, type Country } from './countries/countries'
import { EDGE_SPACE, HEIGHT, MAP_BOTTOM, MIN_ZOOM, projection, WIDTH, type Camera } from './hooks/use-camera'

const CAPITAL_TRIANGLE = '0,-6 5.25,3 -5.25,3'
const TRIANGLE_GROWTH = 0.15

const CapitalTriangle = () => {
  const { k: zoom } = useZoomPanContext()
  return <polygon points={CAPITAL_TRIANGLE} transform={`scale(${zoom ** (TRIANGLE_GROWTH - 1)})`} />
}

// A trackpad pinch arrives as a wheel event with ctrlKey held, so it is let through.
const allowPinchZoom = (event: Event) => {
  const { ctrlKey, button } = event as MouseEvent
  const isCtrlClickOrDrag = ctrlKey && event.type !== 'wheel'
  const isRightOrMiddleClick = button > 0
  if (isCtrlClickOrDrag) return false
  if (isRightOrMiddleClick) return false
  return true
}

const stopPageZoom = (event: WheelEvent) => {
  if (event.ctrlKey) event.preventDefault()
}

type WorldMapProps = {
  camera: Camera
  hoveredCountry: Country | null
  outlinedCountries: Country[]
  getCountryClassName: (country: Country) => string
  onHover: (country: Country | null) => void
  onClick: (country: Country) => void
  onRightClick: (country: Country) => void
  layers: ReactNode
}

export const WorldMap = ({
  camera,
  hoveredCountry,
  outlinedCountries,
  getCountryClassName,
  onHover,
  onClick,
  onRightClick,
  layers,
}: WorldMapProps) => {
  const countryProps = (country: Country) => ({
    className: `country ${getCountryClassName(country)}`,
    'data-testid': country.code,
    onMouseEnter: () => onHover(country),
    onMouseLeave: () => onHover(null),
    onClick: () => onClick(country),
    onContextMenu: () => onRightClick(country),
  })

  const outlined = new Set(outlinedCountries)

  const hasClassName = (id: unknown) => {
    const country = countriesById.get(String(id))
    return country !== undefined && getCountryClassName(country) !== ''
  }

  return (
    <div
      ref={(element) => {
        element?.addEventListener('wheel', stopPageZoom, { passive: false })
        return () => element?.removeEventListener('wheel', stopPageZoom)
      }}
      className={camera.isPanning ? 'world-map camera-panning' : 'world-map'}
      onMouseDownCapture={(event) => {
        if (event.currentTarget.contains(event.target as Node)) event.preventDefault()
      }}
    >
      <ComposableMap width={WIDTH} height={HEIGHT} projection={projection}>
        <ZoomableGroup
          center={camera.view.center}
          zoom={camera.view.zoom}
          filterZoomEvent={allowPinchZoom}
          onMoveStart={camera.stop}
          onMoveEnd={({ coordinates, zoom }) =>
            camera.setView({ center: coordinates!, zoom: zoom! })
          }
          minZoom={MIN_ZOOM}
          maxZoom={100}
          translateExtent={[
            [-EDGE_SPACE, 0],
            [WIDTH + EDGE_SPACE, MAP_BOTTOM],
          ]}
        >
          <Geographies geography="/world.json">
            {({ geographies }) => {
              const land = geographies
                .toSorted((a, b) => Number(hasClassName(a.id)) - Number(hasClassName(b.id)))
                .map((geo) => ({ geo, country: countriesById.get(String(geo.id)) }))
              const isOutlined = ({ country }: { country?: Country }) => country !== undefined && outlined.has(country)
              const outlinedLand = land.filter(isOutlined)
              const drawLand = ({ geo, country }: (typeof land)[number]) => (
                <Geography key={geo.rsmKey} geography={geo} {...(country && countryProps(country))} />
              )
              return [
                ...land.filter((shape) => !isOutlined(shape)).map(drawLand),
                ...outlinedLand.map(({ geo }) => (
                  <Geography key={`outline-${geo.rsmKey}`} geography={geo} className="area-outline" />
                )),
                ...outlinedLand.map(drawLand),
              ]
            }}
          </Geographies>
          {layers}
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
