import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Marker, useZoomPanContext } from 'react-simple-maps'
import { continents, getCountriesIn, type Area, type Continent } from '../countries/countries'
import { useMapScale } from '../hooks/use-map-scale'
import { getMark, Mark, type Marks } from '../marks'
import { AREA_PROGRESS_CARD_MAX_ZOOM, SHIMMER_EVERY_MS } from '../settings'
import { StarIcon } from './icons'

const CARD_SPACE = { width: 200, height: 70 }

const CARD_POSITIONS: Record<Continent, [number, number]> = {
  Africa: [-8.3, -13.4],
  Asia: [146.4, 27.1],
  Europe: [52.1, 62.3],
  'North America': [-130.1, 36.2],
  'South America': [-87.6, -40.1],
  Oceania: [109, -33],
}

export const countLearnt = (marks: Marks, area: Area) => {
  const inArea = getCountriesIn(area)
  return { learnt: inArea.filter((country) => getMark(marks, country) === Mark.Learnt).length, total: inArea.length }
}

const Shimmer = () => {
  const [delay] = useState(() => -(performance.now() % SHIMMER_EVERY_MS))
  return <span className="shimmer" style={{ animationDuration: `${SHIMMER_EVERY_MS}ms`, animationDelay: `${delay}ms` }} />
}

type AreaProgressCardProps = {
  area: Area
  marks: Marks
  isMastered: boolean
  isSelected: boolean
  onSelect: (area: Area) => void
}

const AreaProgressCard = ({ area, marks, isMastered, isSelected, onSelect }: AreaProgressCardProps) => {
  const { t } = useTranslation()
  const { learnt, total } = countLearnt(marks, area)
  const percent = (learnt / total) * 100
  return (
    <button className="area-progress-card" data-area={area} aria-pressed={isSelected} onClick={() => onSelect(area)}>
      {isMastered && <Shimmer />}
      <span className="area-name">{area === '' ? t('world') : t(area, { ns: 'continents' })}</span>
      <span className="area-learnt">
        {isMastered ? (
          <span className="mastered-label">
            <StarIcon />
            {t('mastered')}
          </span>
        ) : (
          <>
            <span className="learnt-bar" style={{ background: `linear-gradient(to right, var(--mantine-color-green-7) ${percent}%, var(--mantine-color-ink-1) ${percent}%)` }} />
            {learnt}/{total}
          </>
        )}
      </span>
    </button>
  )
}

type AreaProgressCardsProps = {
  selected: Area
  marks: Marks
  masteredAreas: Area[]
  onSelect: (area: Area) => void
}

export const SelectedAreaProgressCards = ({ selected, marks, masteredAreas, onSelect }: AreaProgressCardsProps) => (
  <>
    {selected !== '' && (
      <AreaProgressCard key={selected} area={selected} marks={marks} isMastered={masteredAreas.includes(selected)} isSelected onSelect={onSelect} />
    )}
    <AreaProgressCard area="" marks={marks} isMastered={masteredAreas.includes('')} isSelected={selected === ''} onSelect={onSelect} />
  </>
)

export const MapAreaProgressCards = ({ selected, marks, masteredAreas, onSelect }: AreaProgressCardsProps) => {
  const { k: zoom } = useZoomPanContext()
  const mapScale = useMapScale()
  if (mapScale === 0 || zoom > AREA_PROGRESS_CARD_MAX_ZOOM) return null

  return continents
    .filter(({ name }) => name !== selected)
    .map(({ name }) => (
      <Marker key={name} coordinates={CARD_POSITIONS[name]}>
        <foreignObject
          className="map-area-progress-card"
          x={-CARD_SPACE.width / 2}
          y={-CARD_SPACE.height / 2}
          {...CARD_SPACE}
          transform={`scale(${1 / zoom / mapScale})`}
        >
          <div>
            <AreaProgressCard area={name} marks={marks} isMastered={masteredAreas.includes(name)} isSelected={false} onSelect={onSelect} />
          </div>
        </foreignObject>
      </Marker>
    ))
}
