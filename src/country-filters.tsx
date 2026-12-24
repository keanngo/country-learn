import { Anchor, Button, Group, RangeSlider, Slider, Stack, Text } from '@mantine/core'
import { countries, regions, type Continent, type Region } from './countries/countries'
import { useTranslation } from 'react-i18next'
import { BEST_KNOWN_STEP, POPULATION_STOPS } from './settings'

export const LAST_STOP = POPULATION_STOPS.length - 1
export const BEST_KNOWN_STOPS = [
  ...Array.from({ length: Math.floor((countries.length - 1) / BEST_KNOWN_STEP) }, (_, index) => (index + 1) * BEST_KNOWN_STEP),
  countries.length,
]

export type Filters = {
  continent: Continent | ''
  region: Region | ''
  population: [number, number]
  bestKnownCount: number
}

export const DEFAULT_FILTERS: Filters = { continent: '', region: '', population: [0, LAST_STOP], bestKnownCount: countries.length }

export const getMatchingCountries = ({ continent, region, population, bestKnownCount }: Filters) => {
  const lowest = POPULATION_STOPS[population[0]]
  const highest = population[1] === LAST_STOP ? Infinity : POPULATION_STOPS[population[1]]
  const matching = countries.filter(
    (country) =>
      (region === '' ? continent === '' || country.continent === continent : country.region === region) &&
      country.population >= lowest &&
      country.population <= highest,
  )
  const bestKnown = matching.toSorted((a, b) => a.knownRank - b.knownRank).slice(0, bestKnownCount)
  return matching.filter((country) => bestKnown.includes(country))
}

const countRegion = (continent: Filters['continent'], region: Filters['region']) =>
  getMatchingCountries({ ...DEFAULT_FILTERS, continent, region }).length

export const hasExtraFilters = ({ region, population, bestKnownCount }: Filters) =>
  region !== '' || population[0] !== 0 || population[1] !== LAST_STOP || bestKnownCount !== countries.length

export const formatPopulation = (stop: number, language: string) =>
  new Intl.NumberFormat(language, { notation: 'compact' }).format(POPULATION_STOPS[stop])

type CountryFiltersProps = {
  areaName: string
  filters: Filters
  onChange: (filters: Filters) => void
}

export const CountryFilters = ({ areaName, filters, onChange }: CountryFiltersProps) => {
  const { t, i18n } = useTranslation()

  const formatStop = (stop: number) => {
    if (stop === 0) return t('min')
    if (stop === LAST_STOP) return t('max')
    return formatPopulation(stop, i18n.language)
  }

  const formatBestKnown = (count: number) =>
    count === countries.length ? t('all', { count }) : t('top', { count })

  const regionOptions = [
    { value: '' as const, name: t('allRegions') },
    ...regions
      .filter((region) => region.continent === filters.continent)
      .map(({ name }) => ({ value: name, name: t(name, { ns: 'regions' }) })),
  ]

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Text size="lg" fw={600}>
          {areaName}
        </Text>
        <Anchor component="button" c="ink.4" underline="always" onClick={() => onChange({ ...DEFAULT_FILTERS, continent: filters.continent })}>
          {t('reset')}
        </Anchor>
      </Group>
      {filters.continent !== '' && (
        <div role="group" aria-label={t('region')}>
          <Text fw={600} mb={8}>
            {t('region')}
          </Text>
          <Group gap={6}>
            {regionOptions.map(({ value, name }) => (
              <Button
                key={value}
                size="xs"
                color="ink"
                variant={filters.region === value ? 'filled' : 'light'}
                aria-pressed={filters.region === value}
                onClick={() => onChange({ ...filters, region: value })}
              >
                {name} ({countRegion(filters.continent, value)})
              </Button>
            ))}
          </Group>
        </div>
      )}
      <Stack gap={8}>
        <Group justify="space-between">
          <Text fw={600}>{t('population')}</Text>
          <Text className="population-range" c="ink.4">
            {formatStop(filters.population[0])} – {formatStop(filters.population[1])}
          </Text>
        </Group>
        <RangeSlider
          mx={10}
          min={0}
          max={LAST_STOP}
          step={1}
          minRange={1}
          label={null}
          thumbFromLabel={t('minPopulation')}
          thumbToLabel={t('maxPopulation')}
          value={filters.population}
          onChange={(population) => onChange({ ...filters, population })}
        />
      </Stack>
      <Stack gap={8}>
        <Group justify="space-between">
          <Text fw={600}>{t('bestKnown')}</Text>
          <Text className="best-known-range" c="ink.4">
            {formatBestKnown(filters.bestKnownCount)}
          </Text>
        </Group>
        <Slider
          mx={10}
          min={0}
          max={BEST_KNOWN_STOPS.length - 1}
          step={1}
          label={null}
          thumbLabel={t('bestKnownCountries')}
          value={BEST_KNOWN_STOPS.indexOf(filters.bestKnownCount)}
          onChange={(stop) => onChange({ ...filters, bestKnownCount: BEST_KNOWN_STOPS[stop] })}
        />
      </Stack>
    </Stack>
  )
}
