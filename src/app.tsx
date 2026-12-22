import { useState } from 'react'
import { Button, Checkbox, ColorSwatch, Divider, Group, NativeSelect, NumberInput, Text } from '@mantine/core'
import { continents, regions, type Country } from './countries/countries'
import { CountryNames } from './country-names'
import {
  createCountryByCountry,
  createCountryByCountryRetryIncorrect,
  retryCountryByCountry,
  submitCountryByCountry,
  type CountryByCountry,
} from './quiz/country-by-country'
import { CountryFilters, DEFAULT_FILTERS, getMatchingCountries, type Filters } from './country-filters'
import { CountryByCountryBar } from './quiz/country-by-country-bar'
import { NameThemAllBar } from './quiz/name-them-all-bar'
import {
  createNameThemAll,
  createNameThemAllRetryIncorrect,
  findGuessedCountry,
  getNameThemAllClassName,
  getUnnamed,
  giveUp,
  nameCountry,
  retryNameThemAll,
  GuessResult,
  type NameThemAll,
} from './quiz/name-them-all'
import { CountryNumbers, getCountryByCountryClassName } from './quiz/country-numbers'
import {
  answerSuddenDeath,
  createSuddenDeath,
  getAsked,
  getCurrentCountry,
  getSuddenDeathClassName,
  moveToNextCountry,
  type SuddenDeath,
} from './quiz/sudden-death'
import { SuddenDeathBar } from './quiz/sudden-death-bar'
import { getBest, loadBests, setBest, storeBests, type Bests } from './quiz/sudden-death-bests'
import { saveQuiz } from './quiz/quiz-history'
import { LearningPopup } from './quiz/learning-popup'
import { cycleMark, getMark, loadMarks, Mark, storeMarks, type Marks } from './marks'
import { useTranslation } from 'react-i18next'
import { LANGUAGE_NAMES } from './i18n'
import { DEFAULT_QUIZ_SIZE } from './settings'
import { NoteLayer } from './map-notes'
import { useNotes } from './hooks/use-notes'
import { useCamera } from './hooks/use-camera'
import { WorldMap } from './world-map'

const QuizType = {
  SuddenDeath: 'sudden-death',
  CountryByCountry: 'country-by-country',
  NameThemAll: 'name-them-all',
} as const

type QuizType = (typeof QuizType)[keyof typeof QuizType]

const QUIZ_TYPE_NAMES: Record<QuizType, string> = {
  [QuizType.SuddenDeath]: 'Sudden death',
  [QuizType.CountryByCountry]: 'Country by country',
  [QuizType.NameThemAll]: 'Name them all',
}

const MARK_LEGEND = [
  { name: 'prioritise', color: '#ec8f80' },
  { name: 'learnt', color: '#8cc08a' },
  { name: 'normal', color: '#c3cbb8' },
] as const

export const App = () => {
  // lets have app hold most the state that is passed between components
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)
  const [quizType, setQuizType] = useState<QuizType>(QuizType.SuddenDeath)
  const [countryByCountry, setCountryByCountry] = useState<CountryByCountry | null>(null)
  const [nameThemAll, setNameThemAll] = useState<NameThemAll | null>(null)
  const [suddenDeath, setSuddenDeath] = useState<SuddenDeath | null>(null)
  const [isNewBest, setIsNewBest] = useState(false)
  const [isShowingNames, setIsShowingNames] = useState(true)
  const [isShowingCountryPanel, setIsShowingCountryPanel] = useState(true)
  const [isShowingHoverDuringQuiz, setIsShowingHoverDuringQuiz] = useState(false)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [quizSize, setQuizSize] = useState<number | string>(DEFAULT_QUIZ_SIZE)
  const [isViewingLearning, setIsViewingLearning] = useState(false)
  const [marks, setMarks] = useState(loadMarks)
  const [bests, setBests] = useState(loadBests)
  const { t, i18n } = useTranslation()
  const notes = useNotes()
  const camera = useCamera()

  const isQuizzing = countryByCountry !== null || nameThemAll !== null || suddenDeath !== null
  const isBeingAsked =
    hoveredCountry &&
    ((countryByCountry && !countryByCountry.results && countryByCountry.countries.includes(hoveredCountry)) ||
      (nameThemAll && !nameThemAll.isOver && getUnnamed(nameThemAll).includes(hoveredCountry)) ||
      (suddenDeath && !suddenDeath.isOver && getCurrentCountry(suddenDeath) === hoveredCountry))
  const shownCountry = isBeingAsked ? null : hoveredCountry
  const isHidingHover = (countryByCountry || (suddenDeath && !suddenDeath.isOver)) && !isShowingHoverDuringQuiz

  const matchingCountries = getMatchingCountries(filters)
  const size = Number(quizSize)
  const canStartQuiz =
    quizType === QuizType.CountryByCountry
      ? Number.isInteger(size) && size >= 1 && size <= matchingCountries.length
      : matchingCountries.length > 0
  const best = getBest(bests, filters)

  const panToArea = ({ continent, region }: Filters) => {
    const picked =
      regions.find(({ name }) => name === region) ?? continents.find(({ name }) => name === continent)
    if (picked) camera.panToBox(picked.bounds)
    else camera.panToWorld()
  }

  const changeFilters = (next: Filters) => {
    if (next.continent !== filters.continent || next.region !== filters.region) panToArea(next)
    setFilters(next)
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    camera.panToWorld()
    setQuizSize(DEFAULT_QUIZ_SIZE)
  }

  const startSuddenDeath = () => {
    const quiz = createSuddenDeath(matchingCountries, marks)
    setSuddenDeath(quiz)
    setIsNewBest(false)
    camera.jumpTo(getCurrentCountry(quiz))
  }

  const startQuiz = () => {
    if (quizType === QuizType.SuddenDeath) return startSuddenDeath()
    if (quizType === QuizType.NameThemAll) setNameThemAll(createNameThemAll(matchingCountries))
    else setCountryByCountry(createCountryByCountry(matchingCountries, size, marks))
    panToArea(filters)
  }

  const changeBests = (next: Bests) => {
    storeBests(next)
    setBests(next)
  }

  const answerSuddenDeathQuiz = (answer: string) => {
    const answered = answerSuddenDeath(suddenDeath!, answer)
    setSuddenDeath(answered)
    if (!answered.isOver) return
    camera.panToWorld()
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.SuddenDeath], filters, { ...answered, countries: getAsked(answered) }, answered.countries.slice(0, answered.score))
    if (answered.score > (best ?? 0)) {
      changeBests(setBest(bests, filters, answered.score, answered.id))
      setIsNewBest(true)
    }
  }

  const moveSuddenDeathToNext = () => {
    const moved = moveToNextCountry(suddenDeath!)
    setSuddenDeath(moved)
    camera.jumpTo(getCurrentCountry(moved))
  }

  const submit = () => {
    const submitted = submitCountryByCountry(countryByCountry!)
    setCountryByCountry(submitted)
    const isRight = submitted.results!
    const rightCountries = submitted.countries.filter((_, index) => isRight[index])
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.CountryByCountry], filters, submitted, rightCountries)
  }

  const endNameThemAllQuiz = (nameThemAllQuiz: NameThemAll) => {
    setNameThemAll(nameThemAllQuiz)
    saveQuiz(QUIZ_TYPE_NAMES[QuizType.NameThemAll], filters, nameThemAllQuiz, nameThemAllQuiz.named)
  }

  const guessCountry = (guess: string): GuessResult => {
    const country = findGuessedCountry(getUnnamed(nameThemAll!), guess)
    if (country) {
      const named = nameCountry(nameThemAll!, country)
      if (named.isOver) endNameThemAllQuiz(named)
      else setNameThemAll(named)
      return GuessResult.Right
    }
    return findGuessedCountry(nameThemAll!.named, guess) ? GuessResult.AlreadyNamed : GuessResult.Wrong
  }

  const getCountryClassName = (country: Country) => {
    if (countryByCountry) return getCountryByCountryClassName(countryByCountry, country)
    if (nameThemAll) return getNameThemAllClassName(nameThemAll, country)
    if (suddenDeath) return getSuddenDeathClassName(suddenDeath, country)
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
    if (countryByCountry) return <CountryNumbers quiz={countryByCountry} />
    if (nameThemAll)
      return <CountryNames countries={nameThemAll.isOver ? nameThemAll.countries : nameThemAll.named} />
  }

  const moveTo = (index: number) => {
    setCountryByCountry({ ...countryByCountry!, current: index })
  }

  const saveAnswer = (answer: string) =>
    setCountryByCountry({
      ...countryByCountry!,
      answers: countryByCountry!.answers.with(countryByCountry!.current, answer),
    })

  const clickCountry = (country: Country) => {
    if (!countryByCountry) camera.panTo(country)
    else if (countryByCountry.countries.includes(country)) moveTo(countryByCountry.countries.indexOf(country))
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
          bests={bests}
          onMarksChange={changeMarks}
          onNotesChange={notes.change}
          onBestsChange={changeBests}
          onClose={() => setIsViewingLearning(false)}
        />
      )}
      <main
        className={isHidingHover ? 'map-area hiding-hover' : 'map-area'}
        onContextMenu={(event) => event.preventDefault()}
      >
        <WorldMap
          camera={camera}
          hoveredCountry={hoveredCountry}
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
        {countryByCountry && (
          <CountryByCountryBar
            quiz={countryByCountry}
            onMove={moveTo}
            onAnswer={saveAnswer}
            onSubmit={submit}
            onRetry={() => {
              setCountryByCountry(retryCountryByCountry(countryByCountry))
              panToArea(filters)
            }}
            onRetryIncorrect={() => {
              setCountryByCountry(createCountryByCountryRetryIncorrect(countryByCountry))
              panToArea(filters)
            }}
            onStart={startQuiz}
            onQuit={() => setCountryByCountry(null)}
          />
        )}
        {nameThemAll && (
          <NameThemAllBar
            quiz={nameThemAll}
            onGuess={guessCountry}
            onGiveUp={() => endNameThemAllQuiz(giveUp(nameThemAll))}
            onTryAgain={() => {
              setNameThemAll(retryNameThemAll(nameThemAll))
              panToArea(filters)
            }}
            onRetryIncorrect={() => {
              setNameThemAll(createNameThemAllRetryIncorrect(nameThemAll))
              panToArea(filters)
            }}
            onQuit={() => setNameThemAll(null)}
          />
        )}
        {suddenDeath && (
          <SuddenDeathBar
            key={suddenDeath.id}
            quiz={suddenDeath}
            best={best}
            isNewBest={isNewBest}
            onAnswer={answerSuddenDeathQuiz}
            onNext={moveSuddenDeathToNext}
            onStart={startSuddenDeath}
            onQuit={() => setSuddenDeath(null)}
          />
        )}
      </main>
    </div>
  )
}
