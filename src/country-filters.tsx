import { RangeSlider, Slider } from '@mantine/core'
import { continents, countries, regions, type Continent, type Region } from './countries/countries'

export const POPULATION_STOPS = [0, 1e5, 5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8, 2e8, 5e8, 1e9]
export const LAST_STOP = POPULATION_STOPS.length - 1
const BEST_KNOWN_STEP = 5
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

const formatStop = (stop: number) => {
  if (stop === 0) return 'Min'
  if (stop === LAST_STOP) return 'Max'
  const people = POPULATION_STOPS[stop]
  return people < 1e6 ? `${people / 1e3}k` : `${people / 1e6}M`
}

const formatBestKnown = (count: number) =>
  count === countries.length ? `all ${count}` : `top ${count}`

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

export const CountryFilters = ({ filters, matchCount, disabled, onChange, onReset }: CountryFiltersProps) => (
  <>
    <button className="reset-all" disabled={disabled} onClick={onReset}>
      Reset all
    </button>
    <select
      aria-label="Continent"
      value={filters.continent}
      disabled={disabled}
      onChange={(event) => onChange({ ...filters, continent: event.target.value as Continent | '', region: '' })}
    >
      <option value="">World</option>
      {continents.map(({ name }) => (
        <option key={name}>{name}</option>
      ))}
    </select>
    <select
      aria-label="Region"
      value={filters.region}
      disabled={disabled || filters.continent === ''}
      onChange={(event) => onChange({ ...filters, region: event.target.value as Region | '' })}
    >
      <option value="">All regions</option>
      {regions
        .filter((region) => region.continent === filters.continent)
        .map(({ name }) => (
          <option key={name}>{name}</option>
        ))}
    </select>
    <div className="population">
      <div>
        Population: {formatStop(filters.population[0])} – {formatStop(filters.population[1])}
      </div>
      <RangeSlider
        min={0}
        max={LAST_STOP}
        step={1}
        minRange={1}
        label={null}
        thumbFromLabel="Min population"
        thumbToLabel="Max population"
        disabled={disabled}
        value={filters.population}
        onChange={(population) => onChange({ ...filters, population })}
      />
    </div>
    <div className="best-known">
      <div>Best-known: {formatBestKnown(filters.bestKnownCount)}</div>
      <Slider
        min={0}
        max={BEST_KNOWN_STOPS.length - 1}
        step={1}
        label={null}
        thumbLabel="Best-known countries"
        disabled={disabled}
        value={BEST_KNOWN_STOPS.indexOf(filters.bestKnownCount)}
        onChange={(stop) => onChange({ ...filters, bestKnownCount: BEST_KNOWN_STOPS[stop] })}
      />
    </div>
    <div className="match-count">{matchCount} countries match</div>
  </>
)
