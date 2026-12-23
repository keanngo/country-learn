import { useState } from 'react'
import { Button, Checkbox, ColorSwatch, Divider, Group, NativeSelect, NumberInput, Text } from '@mantine/core'
import type { Country } from './countries/countries'
import { CountryNames } from './country-names'
import { CountryFilters, DEFAULT_FILTERS, getMatchingCountries, type Filters } from './country-filters'
import { CountryByCountryBar } from './quiz/country-by-country/country-by-country-bar'
import { NameThemAllBar } from './quiz/name-them-all/name-them-all-bar'
import { getNameThemAllClassName, getUnnamed } from './quiz/name-them-all/name-them-all-rules'
import { CountryNumbers, getCountryByCountryClassName } from './quiz/country-by-country/country-numbers'
import { getCurrentCountry, getSuddenDeathClassName } from './quiz/sudden-death/sudden-death-rules'
import { SuddenDeathBar } from './quiz/sudden-death/sudden-death-bar'
import { getFindOnMapClassName } from './quiz/find-on-map/find-on-map-rules'
import { FindOnMapBar } from './quiz/find-on-map/find-on-map-bar'
import { QUIZ_TYPE_NAMES, QuizType } from './quiz/quiz'
import { useCountryByCountry } from './quiz/country-by-country/use-country-by-country'
import { useFindOnMap } from './quiz/find-on-map/use-find-on-map'
import { useNameThemAll } from './quiz/name-them-all/use-name-them-all'
import { useSuddenDeath } from './quiz/sudden-death/use-sudden-death'
import { useBests } from './quiz/use-bests'
import { LearningPopup } from './quiz/learning-popup'
import { cycleMark, getMark, loadMarks, Mark, storeMarks, type Marks } from './marks'
import { useTranslation } from 'react-i18next'
import { LANGUAGE_NAMES } from './i18n'
import { DEFAULT_QUIZ_SIZE } from './settings'
import { NoteLayer } from './map-notes'
import { useNotes } from './hooks/use-notes'
import { useCamera } from './hooks/use-camera'
import { WorldMap } from './world-map'

const MARK_LEGEND = [
  { name: 'prioritise', color: '#ec8f80' },
  { name: 'learnt', color: '#8cc08a' },
  { name: 'normal', color: '#c3cbb8' },
] as const

export const App = () => {
  // lets have app hold most the state that is passed between components
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)
  const [quizType, setQuizType] = useState<QuizType>(QuizType.SuddenDeath)
  const [isShowingNames, setIsShowingNames] = useState(true)
  const [isShowingCountryPanel, setIsShowingCountryPanel] = useState(true)
  const [isShowingHoverDuringQuiz, setIsShowingHoverDuringQuiz] = useState(false)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [quizSize, setQuizSize] = useState<number | string>(DEFAULT_QUIZ_SIZE)
  const [isViewingLearning, setIsViewingLearning] = useState(false)
  const [marks, setMarks] = useState(loadMarks)
  const { t, i18n } = useTranslation()
  const notes = useNotes()
  const camera = useCamera()

  const matchingCountries = getMatchingCountries(filters)
  const size = Number(quizSize)
  const bests = useBests(filters)
  const quizSetup = { countries: matchingCountries, size, filters, marks, camera, bests }
  // hooks
  // each quiz type's .quiz is the quiz on screen, still being played or showing its results; null when there is none
  const countryByCountry = useCountryByCountry(quizSetup)
  const nameThemAll = useNameThemAll(quizSetup)
  const suddenDeath = useSuddenDeath(quizSetup)
  const findOnMap = useFindOnMap(quizSetup)

  const isQuizzing = countryByCountry.quiz !== null || nameThemAll.quiz !== null || suddenDeath.quiz !== null || findOnMap.quiz !== null
  const isFinding = findOnMap.quiz !== null && !findOnMap.quiz.isOver
  const isBeingAsked =
    hoveredCountry &&
    ((countryByCountry.quiz && !countryByCountry.quiz.results && countryByCountry.quiz.countries.includes(hoveredCountry)) ||
      (nameThemAll.quiz && !nameThemAll.quiz.isOver && getUnnamed(nameThemAll.quiz).includes(hoveredCountry)) ||
      (suddenDeath.quiz && !suddenDeath.quiz.isOver && getCurrentCountry(suddenDeath.quiz) === hoveredCountry))
  const shownCountry = isBeingAsked || isFinding ? null : hoveredCountry
  const isHidingHover = (countryByCountry.quiz || (suddenDeath.quiz && !suddenDeath.quiz.isOver)) && !isShowingHoverDuringQuiz

  const canStartQuiz =
    quizType === QuizType.CountryByCountry
      ? Number.isInteger(size) && size >= 1 && size <= matchingCountries.length
      : matchingCountries.length > 0

  const changeFilters = (next: Filters) => {
    if (next.continent !== filters.continent || next.region !== filters.region) camera.panToArea(next)
    setFilters(next)
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    camera.panToWorld()
    setQuizSize(DEFAULT_QUIZ_SIZE)
  }

  const startQuiz = () => {
    if (quizType === QuizType.SuddenDeath) suddenDeath.start()
    else if (quizType === QuizType.NameThemAll) nameThemAll.start()
    else if (quizType === QuizType.FindOnMap) findOnMap.start()
    else countryByCountry.start()
  }

  const getCountryClassName = (country: Country) => {
    if (countryByCountry.quiz) return getCountryByCountryClassName(countryByCountry.quiz, country)
    if (nameThemAll.quiz) return getNameThemAllClassName(nameThemAll.quiz, country)
    if (suddenDeath.quiz) return getSuddenDeathClassName(suddenDeath.quiz, country)
    if (findOnMap.quiz) return getFindOnMapClassName(findOnMap.quiz, country)
    const mark = getMark(marks, country)
    return mark === Mark.None ? '' : mark
  }

  const changeMarks = (next: Marks) => {
    storeMarks(next)
    setMarks(next)
  }

  const rightClickCountry = (country: Country) => {
    if (!isQuizzing) changeMarks(cycleMark(marks, country))
  }

  const getQuizLayer = () => {
    if (countryByCountry.quiz) return <CountryNumbers quiz={countryByCountry.quiz} />
    if (nameThemAll.quiz)
      return <CountryNames countries={nameThemAll.quiz.isOver ? nameThemAll.quiz.countries : nameThemAll.quiz.named} />
  }

  const clickCountry = (country: Country) => {
    if (isFinding) findOnMap.click(country)
    else if (!countryByCountry.quiz) camera.panTo(country)
    else if (countryByCountry.quiz.countries.includes(country)) countryByCountry.moveTo(countryByCountry.quiz.countries.indexOf(country))
  }

  return (
    <div className="app" lang={i18n.language}>
      <div className="rotate-phone">{t('rotatePhone')}</div>
      <nav className="sidebar">
        <NativeSelect
          label={t('quizType')}
          value={quizType}
          disabled={isQuizzing}
          data={Object.values(QuizType).map((type) => ({ value: type, label: t(QUIZ_TYPE_NAMES[type], { ns: 'quizTypes' }) }))}
          onChange={(event) => setQuizType(event.currentTarget.value as QuizType)}
        />
        <Button disabled={isQuizzing || !canStartQuiz} onClick={startQuiz}>
          {t('startQuiz')}
        </Button>
        {quizType === QuizType.CountryByCountry && (
          <Group justify="space-between" wrap="nowrap">
            <Text>{t('countriesInQuiz')}</Text>
            <NumberInput
              aria-label={t('countriesInQuiz')}
              w={72}
              min={1}
              max={matchingCountries.length}
              clampBehavior="none"
              value={quizSize}
              disabled={isQuizzing}
              onChange={setQuizSize}
            />
          </Group>
        )}
        <CountryFilters
          filters={filters}
          matchCount={matchingCountries.length}
          disabled={isQuizzing}
          onChange={changeFilters}
          onReset={resetFilters}
        />
        <Divider />
        <Checkbox
          label={t('showLabels')}
          checked={isShowingNames}
          disabled={isQuizzing}
          onChange={(event) => setIsShowingNames(event.currentTarget.checked)}
        />
        <Checkbox
          label={t('showCountryPanel')}
          checked={isShowingCountryPanel}
          onChange={(event) => setIsShowingCountryPanel(event.currentTarget.checked)}
        />
        <Checkbox
          label={t('showHoverDuringQuiz')}
          checked={isShowingHoverDuringQuiz}
          disabled={isFinding}
          onChange={(event) => setIsShowingHoverDuringQuiz(event.currentTarget.checked)}
        />
        <Checkbox
          label={t('showNotes')}
          checked={notes.isShowing}
          disabled={isQuizzing}
          onChange={(event) => notes.changeIsShowing(event.currentTarget.checked)}
        />
        <div className="mark-legend">
          <Text size="sm" c="dimmed">
            {t('rightClickACountry')}
          </Text>
          <Group justify="space-between" mt={4}>
            {MARK_LEGEND.map(({ name, color }) => (
              <Group key={name} gap={4}>
                <ColorSwatch color={color} size={10} radius={2} withShadow={false} />
                <Text size="sm" c="dimmed">
                  {t(name)}
                </Text>
              </Group>
            ))}
          </Group>
        </div>
        <NativeSelect
          label={t('language')}
          data={Object.entries(LANGUAGE_NAMES).map(([value, label]) => ({ value, label }))}
          value={i18n.language}
          onChange={(event) => i18n.changeLanguage(event.currentTarget.value)}
        />
        <Button
          mt="auto"
          variant={notes.isPlacing ? 'filled' : 'default'}
          aria-pressed={notes.isPlacing}
          disabled={!notes.isShowing}
          onClick={notes.togglePlacing}
        >
          {t('addNote')}
        </Button>
        <Button variant="default" disabled={isQuizzing} onClick={() => setIsViewingLearning(true)}>
          {t('viewLearning')}
        </Button>
      </nav>
      {isViewingLearning && (
        <LearningPopup
          marks={marks}
          notes={notes.notes}
          bests={bests.bests}
          onMarksChange={changeMarks}
          onNotesChange={notes.change}
          onBestsChange={bests.change}
          onClose={() => setIsViewingLearning(false)}
        />
      )}
      <main
        className={`map-area ${isHidingHover ? 'hiding-hover' : ''} ${isFinding ? 'finding' : ''}`}
        onContextMenu={(event) => event.preventDefault()}
      >
        <WorldMap
          camera={camera}
          hoveredCountry={isFinding ? null : hoveredCountry}
          getCountryClassName={getCountryClassName}
          layers={
            <>
              {getQuizLayer()}
              {!isQuizzing && isShowingNames && <CountryNames countries={matchingCountries} />}
              <NoteLayer notes={notes} />
            </>
          }
          onHover={setHoveredCountry}
          onClick={clickCountry}
          onRightClick={rightClickCountry}
        />
        <small className="credits">
          {t('data')}: <a href="https://github.com/mledoze/countries">world-countries</a> (
          <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>),{' '}
          <a href="https://www.naturalearthdata.com">Natural Earth</a>,{' '}
          <a href="https://cldr.unicode.org">Unicode CLDR</a>,{' '}
          <a href="https://data.worldbank.org/indicator/SP.POP.TOTL">World Bank</a> (
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)
        </small>
        {isShowingCountryPanel && shownCountry && (
          <div className="country-panel">
            <span className={`fi fi-${shownCountry.code.toLowerCase()}`} />
            <div>
              <div>{t(shownCountry.name, { ns: 'countries' })}</div>
             {/* some countries have more than one capital */}
              <small>{shownCountry.capitals.map(({ name }) => t(name, { ns: 'capitals' })).join(', ')}</small>
            </div>
          </div>
        )}
        {countryByCountry.quiz && (
          <CountryByCountryBar
            quiz={countryByCountry.quiz}
            onMove={countryByCountry.moveTo}
            onAnswer={countryByCountry.saveAnswer}
            onSubmit={countryByCountry.submit}
            onRetry={countryByCountry.retry}
            onRetryIncorrect={countryByCountry.retryIncorrect}
            onStart={startQuiz}
            onQuit={countryByCountry.quit}
          />
        )}
        {nameThemAll.quiz && (
          <NameThemAllBar
            quiz={nameThemAll.quiz}
            onGuess={nameThemAll.guess}
            onGiveUp={nameThemAll.giveUp}
            onTryAgain={nameThemAll.tryAgain}
            onRetryIncorrect={nameThemAll.retryIncorrect}
            best={nameThemAll.best}
            isNewBest={bests.isNewBest}
            onQuit={nameThemAll.quit}
          />
        )}
        {suddenDeath.quiz && (
          <SuddenDeathBar
            key={suddenDeath.quiz.id}
            quiz={suddenDeath.quiz}
            best={suddenDeath.best}
            isNewBest={bests.isNewBest}
            onAnswer={suddenDeath.answer}
            onNext={suddenDeath.moveToNext}
            onStart={startQuiz}
            onQuit={suddenDeath.quit}
          />
        )}
        {findOnMap.quiz && (
          <FindOnMapBar
            quiz={findOnMap.quiz}
            best={findOnMap.best}
            isNewBest={bests.isNewBest}
            onNext={findOnMap.moveToNext}
            onStart={startQuiz}
            onQuit={findOnMap.quit}
          />
        )}
      </main>
    </div>
  )
}
