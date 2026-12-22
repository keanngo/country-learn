import { Anchor, NativeSelect, RangeSlider, Slider, Stack, Text } from '@mantine/core'
import { continents, countries, regions, type Continent, type Region } from './countries/countries'
import { useTranslation } from 'react-i18next'
import { BEST_KNOWN_STEP, POPULATION_STOPS } from './settings'

export const LAST_STOP = POPULATION_STOPS.length - 1
const BEST_KNOWN_STOPS = [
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

type CountryFiltersProps = {
  filters: Filters
  matchCount: number
  disabled: boolean
  onChange: (filters: Filters) => void
  onReset: () => void
}

export const CountryFilters = ({ filters, matchCount, disabled, onChange, onReset }: CountryFiltersProps) => {
  const { t, i18n } = useTranslation()

  const formatStop = (stop: number) => {
    if (stop === 0) return t('min')
    if (stop === LAST_STOP) return t('max')
    return new Intl.NumberFormat(i18n.language, { notation: 'compact' }).format(POPULATION_STOPS[stop])
  }

  const formatBestKnown = (count: number) =>
    count === countries.length ? t('all', { count }) : t('top', { count })

  return (
    <>
      <Anchor component="button" className="reset-all" size="sm" c="dimmed" underline="always" disabled={disabled} onClick={onReset}>
        {t('resetAll')}
      </Anchor>
      <NativeSelect
        aria-label={t('continent')}
        value={filters.continent}
        disabled={disabled}
        data={[
          { value: '', label: t('world') },
          ...continents.map(({ name }) => ({ value: name, label: t(name, { ns: 'continents' }) })),
        ]}
        onChange={(event) => onChange({ ...filters, continent: event.currentTarget.value as Continent | '', region: '' })}
      />
      <NativeSelect
        aria-label={t('region')}
        value={filters.region}
        disabled={disabled || filters.continent === ''}
        data={[
          { value: '', label: t('allRegions') },
          ...regions
            .filter((region) => region.continent === filters.continent)
            .map(({ name }) => ({ value: name, label: t(name, { ns: 'regions' }) })),
        ]}
        onChange={(event) => onChange({ ...filters, region: event.currentTarget.value as Region | '' })}
      />
      <Stack gap={8}>
        <Text>
          {t('population')}: {formatStop(filters.population[0])} – {formatStop(filters.population[1])}
        </Text>
        <RangeSlider
          min={0}
          max={LAST_STOP}
          step={1}
          minRange={1}
          label={null}
          thumbFromLabel={t('minPopulation')}
          thumbToLabel={t('maxPopulation')}
          disabled={disabled}
          value={filters.population}
          onChange={(population) => onChange({ ...filters, population })}
        />
      </Stack>
      <Stack gap={8}>
        <Text>
          {t('bestKnown')}: {formatBestKnown(filters.bestKnownCount)}
        </Text>
        <Slider
          min={0}
          max={BEST_KNOWN_STOPS.length - 1}
          step={1}
          label={null}
          thumbLabel={t('bestKnownCountries')}
          disabled={disabled}
          value={BEST_KNOWN_STOPS.indexOf(filters.bestKnownCount)}
          onChange={(stop) => onChange({ ...filters, bestKnownCount: BEST_KNOWN_STOPS[stop] })}
        />
      </Stack>
      <Text className="match-count" c="dimmed">{t('countriesMatch', { count: matchCount })}</Text>
    </>
  )
}
