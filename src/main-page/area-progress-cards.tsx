import { useState } from 'react'
import { Center, Group, Progress, Text, UnstyledButton } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { Marker, useZoomPanContext } from 'react-simple-maps'
import { continents, getCountriesIn, type Area, type Continent } from '../countries/countries'
import { useMapScale } from '../hooks/use-map-scale'
import { countLearnt, type Marks } from '../marks'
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
  const learnt = countLearnt(marks, area)
  const total = getCountriesIn(area).length
  return (
    <UnstyledButton className="area-progress-card" data-area={area} aria-pressed={isSelected} onClick={() => onSelect(area)}>
      {isMastered && <Shimmer />}
      <Text span inherit className="area-name">
        {area === '' ? t('world') : t(area, { ns: 'continents' })}
      </Text>
      <Group className="area-learnt" wrap="nowrap">
        {isMastered ? (
          <Group gap="0.35em" wrap="nowrap">
            <StarIcon />
            {t('mastered')}
          </Group>
        ) : (
          <>
            <Progress className="learnt-bar" value={(learnt / total) * 100} color="green.7" bg="ink.1" radius="xl" flex={1} aria-hidden />
            {learnt}/{total}
          </>
        )}
      </Group>
    </UnstyledButton>
  )
}

type AreaProgressCardsProps = {
  selected: Area
  marks: Marks
  masteredAreas: Area[]
  onSelect: (area: Area) => void
}

export const WorldProgressCard = ({ selected, marks, masteredAreas, onSelect }: AreaProgressCardsProps) => (
  <AreaProgressCard area="" marks={marks} isMastered={masteredAreas.includes('')} isSelected={selected === ''} onSelect={onSelect} />
)

export const MapAreaProgressCards = ({ selected, marks, masteredAreas, onSelect }: AreaProgressCardsProps) => {
  const { k: zoom } = useZoomPanContext()
  const mapScale = useMapScale()
  if (mapScale === 0 || zoom > AREA_PROGRESS_CARD_MAX_ZOOM) return null

  return continents.map(({ name }) => (
    <Marker key={name} coordinates={CARD_POSITIONS[name]}>
      <foreignObject
        className="map-area-progress-card"
        x={-CARD_SPACE.width / 2}
        y={-CARD_SPACE.height / 2}
        {...CARD_SPACE}
        transform={`scale(${1 / zoom / mapScale})`}
      >
        <Center h="100%">
          <AreaProgressCard area={name} marks={marks} isMastered={masteredAreas.includes(name)} isSelected={name === selected} onSelect={onSelect} />
        </Center>
      </foreignObject>
    </Marker>
  ))
}
