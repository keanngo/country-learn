import { useTranslation } from 'react-i18next'
import { Marker, useZoomPanContext } from 'react-simple-maps'
import { continents, countries, type Continent } from '../countries/countries'
import { useMapScale } from '../hooks/use-map-scale'
import { getMark, Mark, type Marks } from '../marks'
import { AREA_PROGRESS_CARD_MAX_ZOOM } from '../settings'

const CARD_SPACE = { width: 200, height: 70 }

const CARD_POSITIONS: Record<Continent, [number, number]> = {
  Africa: [-8.3, -13.4],
  Asia: [146.4, 27.1],
  Europe: [52.1, 62.3],
  'North America': [-130.1, 36.2],
  'South America': [-87.6, -40.1],
  Oceania: [109, -33],
}

export type Area = Continent | ''

export const countLearnt = (marks: Marks, area: Area) => {
  const inArea = countries.filter(({ continent }) => area === '' || continent === area)
  return { learnt: inArea.filter((country) => getMark(marks, country) === Mark.Learnt).length, total: inArea.length }
}

type AreaProgressCardProps = {
  area: Area
  marks: Marks
  isSelected: boolean
  onSelect: (area: Area) => void
}

const AreaProgressCard = ({ area, marks, isSelected, onSelect }: AreaProgressCardProps) => {
  const { t } = useTranslation()
  const { learnt, total } = countLearnt(marks, area)
  const percent = (learnt / total) * 100
  return (
    <button className="area-progress-card" title={t('learntOf', { learnt, total })} aria-pressed={isSelected} onClick={() => onSelect(area)}>
      <span className="area-name">{area === '' ? t('world') : t(area, { ns: 'continents' })}</span>
      <span className="area-learnt">
        <span className="learnt-bar" style={{ background: `linear-gradient(to right, var(--mantine-color-green-7) ${percent}%, var(--mantine-color-ink-1) ${percent}%)` }} />
        {learnt}/{total}
      </span>
    </button>
  )
}

type AreaProgressCardsProps = {
  selected: Area
  marks: Marks
  onSelect: (area: Area) => void
}

export const SelectedAreaProgressCards = ({ selected, marks, onSelect }: AreaProgressCardsProps) => (
  <>
    <AreaProgressCard area="" marks={marks} isSelected={selected === ''} onSelect={onSelect} />
    {selected !== '' && <AreaProgressCard area={selected} marks={marks} isSelected onSelect={onSelect} />}
  </>
)

export const MapAreaProgressCards = ({ selected, marks, onSelect }: AreaProgressCardsProps) => {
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
            <AreaProgressCard area={name} marks={marks} isSelected={false} onSelect={onSelect} />
          </div>
        </foreignObject>
      </Marker>
    ))
}
