import { useRef } from 'react'
import { ActionIcon, Button, Indicator, NumberInput, Paper, Popover, type NumberInputHandlers } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { areas, type Area } from '../countries/countries'
import { CountryFilters, hasExtraFilters, type Filters } from '../country-filters'
import type { Marks } from '../marks'
import { QUIZ_TYPE_NAMES, QuizType } from '../quiz/quiz'
import { ShareButton } from '../quiz/share-button'
import type { BestsState } from '../quiz/use-bests'
import { countLearnt } from './area-progress-cards'
import { FiltersIcon } from './icons'
import { ButtonDropdownMenu } from './button-dropdown-menu'

type QuizSizeInputProps = {
  size: number | string
  max: number
  onChange: (size: number | string) => void
}

const QuizSizeInput = ({ size, max, onChange }: QuizSizeInputProps) => {
  const { t } = useTranslation()
  const handlers = useRef<NumberInputHandlers>(null)
  return (
    <div className="quiz-size" title={t('countriesInQuiz')}>
      <ActionIcon className="soft-button" aria-label={t('fewerCountries')} onClick={() => handlers.current?.decrement()}>
        −
      </ActionIcon>
      <NumberInput
        handlersRef={handlers}
        aria-label={t('countriesInQuiz')}
        variant="unstyled"
        hideControls
        min={1}
        max={max}
        clampBehavior="none"
        value={size}
        onChange={onChange}
      />
      <ActionIcon className="soft-button" aria-label={t('moreCountries')} onClick={() => handlers.current?.increment()}>
        +
      </ActionIcon>
    </div>
  )
}

type QuizStartPanelProps = {
  quizType: QuizType
  filters: Filters
  marks: Marks
  bests: BestsState
  matchCount: number
  quizSize: number | string
  shareLink: string
  canStart: boolean
  onQuizTypeChange: (type: QuizType) => void
  onAreaChange: (area: Area) => void
  onFiltersChange: (filters: Filters) => void
  onQuizSizeChange: (size: number | string) => void
  onStart: () => void
}

export const QuizStartPanel = ({
  quizType,
  filters,
  marks,
  bests,
  matchCount,
  quizSize,
  shareLink,
  canStart,
  onQuizTypeChange,
  onAreaChange,
  onFiltersChange,
  onQuizSizeChange,
  onStart,
}: QuizStartPanelProps) => {
  const { t } = useTranslation()

  const getAreaName = (area: Area) => (area === '' ? t('world') : t(area, { ns: 'continents' }))
  const areaName = filters.region === '' ? getAreaName(filters.continent) : t(filters.region, { ns: 'regions' })

  const getBestText = (type: QuizType) => {
    if (type === QuizType.CountryByCountry) return ''
    const best = bests.getBestFor(type)
    return best === undefined ? t('noBest') : t('best', { best })
  }

  const bestText = getBestText(quizType)

  return (
    <Paper className="quiz-start-panel" shadow="md">
      <ButtonDropdownMenu
        className="soft-button quiz-type-button"
        label={t('quizType')}
        value={quizType}
        optionPadding={12}
        options={Object.values(QuizType).map((type) => ({
          value: type,
          name: t(QUIZ_TYPE_NAMES[type], { ns: 'quizTypes' }),
          detail: getBestText(type),
          hasLineBelow: type === QuizType.FindOnMap,
        }))}
        onChange={onQuizTypeChange}
      />
      {quizType === QuizType.CountryByCountry && <QuizSizeInput size={quizSize} max={matchCount} onChange={onQuizSizeChange} />}
      <ButtonDropdownMenu
        className="area-button"
        label={t('area')}
        value={filters.continent}
        buttonText={areaName}
        buttonDetail={
          <span className="area-detail">
            <span className="match-count">{t('countryCount', { count: matchCount })}</span>
            {bestText && <span className="match-best"> · {bestText}</span>}
          </span>
        }
        options={areas.map((area) => {
          const { learnt, total } = countLearnt(marks, area)
          return { value: area, name: getAreaName(area), detail: `${learnt}/${total}` }
        })}
        onChange={onAreaChange}
      />
      <Popover position="top-end" offset={20} width={440} radius="lg" shadow="md" clickOutsideEvents={['pointerdown']}>
        <Popover.Target>
          <Indicator className="filters-button" offset={8} disabled={!hasExtraFilters(filters)}>
            <ActionIcon className="soft-button" aria-label={t('filters')} title={t('filters')}>
              <FiltersIcon />
            </ActionIcon>
          </Indicator>
        </Popover.Target>
        <Popover.Dropdown className="popup">
          <CountryFilters areaName={areaName} filters={filters} onChange={onFiltersChange} />
        </Popover.Dropdown>
      </Popover>
      <ShareButton message={t('shareQuiz')} link={shareLink} disabled={!canStart} />
      <Button className="start-button" disabled={!canStart} onClick={onStart}>
        {t('startQuiz')}
      </Button>
    </Paper>
  )
}
