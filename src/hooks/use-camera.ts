import { useRef, useState } from 'react'
import { geoMercator } from 'd3-geo'
import { interpolateZoom } from 'd3-interpolate'
import { continents, regions, type Box, type Country } from '../countries/countries'
import { CAMERA_PAN_MS, CLICKED_COUNTRY_SCREEN_FILL, JUMP_ZOOM_SCALE, MAX_CLICK_ZOOM } from '../settings'

export const WIDTH = 960
export const HEIGHT = 640
export const MAP_BOTTOM = 930
export const EDGE_SPACE = 50
export const MIN_ZOOM = 0.87
const QUIZ_BAR_SPACE = 85
const VISIBLE_HEIGHT = HEIGHT - QUIZ_BAR_SPACE
const CENTER: [number, number] = [0, 44]

type View = { center: [number, number]; zoom: number }

export const projection = geoMercator()
  .translate([WIDTH / 2, HEIGHT / 2])
  .center(CENTER)

const WORLD_VIEW: View = {
  center: projection.invert!([WIDTH / 2, HEIGHT / 2 / MIN_ZOOM])!,
  zoom: MIN_ZOOM,
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const easeInOut = (progress: number) => progress * progress * (3 - 2 * progress)

const getView = ([west, south, east, north]: Box, zoomScale = 1): View => {
  const [left, top] = projection([west, north])!
  const [right, bottom] = projection([east, south])!
  const fitZoom = Math.min(
    (WIDTH * CLICKED_COUNTRY_SCREEN_FILL) / (right - left),
    (VISIBLE_HEIGHT * CLICKED_COUNTRY_SCREEN_FILL) / (bottom - top),
  )
  const zoom = Math.max(clamp(fitZoom, MIN_ZOOM, MAX_CLICK_ZOOM) * zoomScale, MIN_ZOOM)
  const halfWidth = WIDTH / 2 / zoom
  const halfHeight = HEIGHT / 2 / zoom
  const x = clamp((left + right) / 2, halfWidth - EDGE_SPACE, WIDTH + EDGE_SPACE - halfWidth)
  const middleAboveQuizBar = (top + bottom) / 2 + QUIZ_BAR_SPACE / 2 / zoom
  const y = clamp(middleAboveQuizBar, halfHeight, MAP_BOTTOM - halfHeight)
  return { center: projection.invert!([x, y])!, zoom }
}

type PickedArea = { continent: string; region: string }

const getAreaView = ({ continent, region }: PickedArea) => {
  const picked = regions.find(({ name }) => name === region) ?? continents.find(({ name }) => name === continent)
  return picked ? getView(picked.bounds) : WORLD_VIEW
}

const toCamera = ({ center, zoom }: View): [number, number, number] => {
  const [x, y] = projection(center)!
  return [x, y, WIDTH / zoom]
}

export const useCamera = (openingArea: PickedArea) => {
  const [view, setView] = useState<View>(() => getAreaView(openingArea))
  const [isPanning, setIsPanning] = useState(false)
  const animation = useRef(0)

  const stop = () => {
    cancelAnimationFrame(animation.current)
    setIsPanning(false)
  }

  const pan = (to: View) => {
    stop()
    const getCamera = interpolateZoom(toCamera(view), toCamera(to))
    const isAlreadyThere = Math.abs(getCamera.duration) < 1
    if (isAlreadyThere) return

    const start = performance.now()

    const move = (now: number) => {
      const progress = clamp((now - start) / CAMERA_PAN_MS, 0, 1)
      const [x, y, width] = getCamera(easeInOut(progress))
      setView({ center: projection.invert!([x, y])!, zoom: Math.max(WIDTH / width, MIN_ZOOM) })
      if (progress < 1) animation.current = requestAnimationFrame(move)
      else setIsPanning(false)
    }
    setIsPanning(true)
    animation.current = requestAnimationFrame(move)
  }

  return {
    view,
    setView,
    isPanning,
    stop,
    panTo: (country: Country) => pan(getView(country.bounds)),
    jumpTo: (country: Country) => {
      stop()
      setView(getView(country.bounds, JUMP_ZOOM_SCALE))
    },
    panToWorld: () => pan(WORLD_VIEW),
    panToArea: (area: PickedArea) => pan(getAreaView(area)),
  }
}

export type Camera = ReturnType<typeof useCamera>
