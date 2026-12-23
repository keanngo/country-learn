import { Title } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { countries } from '../countries/countries'
import { formatPopulation, LAST_STOP, type Filters } from '../country-filters'
import './quiz.css'

export const QuizHeading = ({ name, filters }: { name: string; filters: Filters }) => {
  const { t, i18n } = useTranslation()
  const { continent, region, population, bestKnownCount } = filters

  const getPopulationText = () => {
    const [min, max] = population.map((stop) => formatPopulation(stop, i18n.language))
    if (population[0] === 0) return t('populationUnder', { max })
    if (population[1] === LAST_STOP) return t('populationOver', { min })
    return t('populationBetween', { min, max })
  }

  return (
    <div className="quiz-heading">
      <Title order={1}>{name}</Title>
      <span>{continent === '' ? t('world') : t(continent, { ns: 'continents' })}</span>
      <ul aria-label={t('filters')}>
        {region !== '' && <li>{t(region, { ns: 'regions' })}</li>}
        {(population[0] !== 0 || population[1] !== LAST_STOP) && <li>{getPopulationText()}</li>}
        {bestKnownCount !== countries.length && <li>{t('topBestKnown', { count: bestKnownCount })}</li>}
      </ul>
    </div>
  )
}
