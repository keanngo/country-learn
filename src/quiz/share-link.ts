import { continents, regions } from '../countries/countries'
import { BEST_KNOWN_STOPS, DEFAULT_FILTERS, getMatchingCountries, LAST_STOP, type Filters } from '../country-filters'
import { DEFAULT_QUIZ_SIZE, POPULATION_STOPS } from '../settings'
import { QuizType } from './quiz'

type QuizChoices = { quizType: QuizType; filters: Filters; quizSize: number }

export const DEFAULT_QUIZ_CHOICES: QuizChoices = {
  quizType: QuizType.SuddenDeath,
  filters: DEFAULT_FILTERS,
  quizSize: DEFAULT_QUIZ_SIZE,
}

export const getShareLink = ({ quizType, filters, quizSize }: QuizChoices) => {
  const { continent, region, population, bestKnownCount } = filters
  const link = new URL('/', window.location.origin)
  const parameters = link.searchParams
  parameters.set('quiz', quizType)
  if (continent !== '') parameters.set('continent', continent)
  if (region !== '') parameters.set('region', region)
  if (population[0] !== 0) parameters.set('minPopulation', String(POPULATION_STOPS[population[0]]))
  if (population[1] !== LAST_STOP) parameters.set('maxPopulation', String(POPULATION_STOPS[population[1]]))
  if (bestKnownCount !== DEFAULT_FILTERS.bestKnownCount) parameters.set('top', String(bestKnownCount))
  if (quizType === QuizType.CountryByCountry) parameters.set('size', String(quizSize))
  return link.href
}

const isValid = ({ quizType, filters, quizSize }: QuizChoices) => {
  const { continent, region, population, bestKnownCount } = filters
  return (
    Object.values(QuizType).includes(quizType) &&
    (continent === '' || continents.some(({ name }) => name === continent)) &&
    (region === '' || regions.some((option) => option.name === region && option.continent === continent)) &&
    population[0] !== -1 &&
    population[0] <= population[1] &&
    BEST_KNOWN_STOPS.includes(bestKnownCount) &&
    Number.isInteger(quizSize) &&
    quizSize >= 1 &&
    (quizType !== QuizType.CountryByCountry || quizSize <= getMatchingCountries(filters).length)
  )
}

export const readShareLink = (): QuizChoices | null => {
  const parameters = new URLSearchParams(window.location.search)
  const getStop = (name: string, defaultStop: number) =>
    parameters.has(name) ? POPULATION_STOPS.indexOf(Number(parameters.get(name))) : defaultStop

  const choices = {
    quizType: parameters.get('quiz') as QuizType,
    filters: {
      continent: (parameters.get('continent') ?? '') as Filters['continent'],
      region: (parameters.get('region') ?? '') as Filters['region'],
      population: [getStop('minPopulation', 0), getStop('maxPopulation', LAST_STOP)] as Filters['population'],
      bestKnownCount: Number(parameters.get('top') ?? DEFAULT_FILTERS.bestKnownCount),
    },
    quizSize: Number(parameters.get('size') ?? DEFAULT_QUIZ_SIZE),
  }
  return isValid(choices) ? choices : null
}
