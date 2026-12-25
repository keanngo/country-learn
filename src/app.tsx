import { useEffect, useState } from 'react'
import { Button, Stack, Title } from '@mantine/core'
import { areas, countries, type Area, type Country } from './countries/countries'
import { CountryNames } from './country-names'
import { getMatchingCountries, type Filters } from './country-filters'
import { CountryByCountryBar } from './quiz/country-by-country/country-by-country-bar'
import { NameThemAllBar } from './quiz/name-them-all/name-them-all-bar'
import { CountryNumbers } from './quiz/country-by-country/country-numbers'
import { SuddenDeathBar } from './quiz/sudden-death/sudden-death-bar'
import { FindOnMapBar } from './quiz/find-on-map/find-on-map-bar'
import { TrueOrFalseBar } from './quiz/true-or-false/true-or-false-bar'
import { isMastered } from './quiz/mastery'
import { QUIZ_TYPE_NAMES, QuizType } from './quiz/quiz'
import { QuizHeading } from './quiz/quiz-heading'
import { DEFAULT_QUIZ_CHOICES, getShareLink, readShareLink } from './quiz/share-link'
import { useCountryByCountry } from './quiz/country-by-country/use-country-by-country'
import { useFindOnMap } from './quiz/find-on-map/use-find-on-map'
import { useNameThemAll } from './quiz/name-them-all/use-name-them-all'
import { useSuddenDeath } from './quiz/sudden-death/use-sudden-death'
import { useTrueOrFalse } from './quiz/true-or-false/use-true-or-false'
import { useBests } from './quiz/use-bests'
import { useMarkChanges } from './quiz/use-mark-changes'
import { useQuizHistory } from './quiz/use-quiz-history'
import { LearningPopup } from './quiz/learning-popup'
import { ResultsCard } from './quiz/results-card'
import { TinyCountryRings } from './quiz/tiny-country-rings'
import { MapAreaProgressCards, SelectedAreaProgressCards } from './main-page/area-progress-cards'
import { DisplayOptions } from './main-page/display-options'
import { LanguageIcon, LearningIcon, NoteIcon } from './main-page/icons'
import { ButtonDropdownMenu } from './main-page/button-dropdown-menu'
import { QuizStartPanel } from './main-page/quiz-start-panel'
import './main-page/main-page.css'
import { getMark, loadMarks, Mark, prioritise, restoreMark, storeMarks, type MarkEntry, type Marks } from './marks'
import { useTranslation } from 'react-i18next'
import { LANGUAGE_NAMES } from './i18n'
import { NoteLayer } from './map-notes'
import { useNotes } from './hooks/use-notes'
import { useCamera } from './hooks/use-camera'
import { TutorialButton } from './tutorial/tutorial-button'
import { TutorialTarget } from './tutorial/tutorial-target'
import { useTutorial } from './tutorial/use-tutorial'
import { WorldMap } from './world-map'

export const App = () => {
  // lets have app hold most the state that is passed between components
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)
  const { practiceCountries } = useTutorial()
  const [openingQuizChoices] = useState(() => readShareLink() ?? DEFAULT_QUIZ_CHOICES)
  const [quizType, setQuizType] = useState(openingQuizChoices.quizType)
  const [isShowingNames, setIsShowingNames] = useState(true)
  const [isShowingAreaProgressCards, setIsShowingAreaProgressCards] = useState(true)
  const [isShowingCountryCard, setIsShowingCountryCard] = useState(true)
  const [isShowingHoverDuringQuiz, setIsShowingHoverDuringQuiz] = useState(false)
  const [filters, setFilters] = useState(openingQuizChoices.filters)
  const [quizSize, setQuizSize] = useState<number | string>(openingQuizChoices.quizSize)
  const [isViewingLearning, setIsViewingLearning] = useState(false)
  const [marks, setMarks] = useState(loadMarks)
  // the latest right-click, which right-clicking the same country again undoes
  const [lastRightClick, setLastRightClick] = useState<{ before: MarkEntry | undefined; after: MarkEntry } | null>(null)
  const { t, i18n } = useTranslation()
  const notes = useNotes()
  const camera = useCamera(filters)

  useEffect(() => window.history.replaceState(null, '', '/'), [])

  const matchingCountries = getMatchingCountries(filters)
  const quizCountries = practiceCountries ?? matchingCountries
  const size = Number(quizSize)
  const shareLink = getShareLink({ quizType, filters, quizSize: size })
  const bests = useBests(filters)
  const history = useQuizHistory(filters)
  const masteredAreas = areas.filter((area) => isMastered({ marks, quizzes: history.quizzes }, area))
  const changeMarks = (next: Marks) => {
    storeMarks(next)
    setMarks(next)
  }

  const markChanges = useMarkChanges(marks, changeMarks)
  const quizSetup = { countries: quizCountries, size, filters, marks, camera, bests, markChanges, history }
  // hooks
  // each quiz type's .quiz is the quiz on screen, still being played or showing its results; null when there is none
  const countryByCountry = useCountryByCountry(quizSetup)
  const nameThemAll = useNameThemAll(quizSetup)
  const suddenDeath = useSuddenDeath(quizSetup)
  const findOnMap = useFindOnMap(quizSetup)
  const trueOrFalse = useTrueOrFalse(quizSetup)

  const quizzes = {
    [QuizType.SuddenDeath]: suddenDeath,
    [QuizType.CountryByCountry]: countryByCountry,
    [QuizType.NameThemAll]: nameThemAll,
    [QuizType.FindOnMap]: findOnMap,
    [QuizType.TrueOrFalse]: trueOrFalse,
  }
  const activeQuiz = Object.values(quizzes).find(({ quiz }) => quiz !== null)

  const isQuizzing = activeQuiz !== undefined
  const isFinding = findOnMap.quiz !== null && !findOnMap.quiz.isOver
  const shownCountry = hoveredCountry && activeQuiz?.isHidingName(hoveredCountry) ? null : hoveredCountry
  const isJumpingBetweenCountries =
    (suddenDeath.quiz !== null && !suddenDeath.quiz.isOver) || (trueOrFalse.quiz !== null && !trueOrFalse.quiz.isOver)
  const isHidingHover = (countryByCountry.quiz || isJumpingBetweenCountries) && !isShowingHoverDuringQuiz

  const canStartQuiz =
    quizType === QuizType.CountryByCountry
      ? Number.isInteger(size) && size >= 1 && size <= matchingCountries.length
      : matchingCountries.length > 0

  const changeFilters = (next: Filters) => {
    if (next.continent !== filters.continent || next.region !== filters.region) camera.panToArea(next)
    setFilters(next)
  }

  const selectArea = (continent: Area) => {
    const next: Filters = { ...filters, continent, region: '' }
    setFilters(next)
    camera.panToArea(next)
  }

  const startQuiz = () => {
    markChanges.clear()
    quizzes[quizType].start()
  }

  const quitQuiz = () => {
    markChanges.clear()
    activeQuiz!.quit()
    camera.panToArea(filters)
  }

  const highlightedCountries = isQuizzing || matchingCountries.length === countries.length ? [] : matchingCountries

  const getCountryClassName = (country: Country) => {
    if (activeQuiz) return activeQuiz.getClassName(country)
    const mark = getMark(marks, country)
    if (mark !== Mark.Normal) return mark
    return highlightedCountries.includes(country) ? 'matching' : ''
  }

  const unansweredCountries = countries.filter((country) => getCountryClassName(country) === 'unnamed')

  const rightClickCountry = (country: Country) => {
    if (isQuizzing) return
    const before = marks[country.name]
    if (lastRightClick && before === lastRightClick.after) {
      changeMarks(restoreMark(marks, country, lastRightClick.before))
      setLastRightClick(null)
    } else if (getMark(marks, country) === Mark.Prioritise) {
      setLastRightClick(null)
    } else {
      const next = prioritise(marks, country)
      changeMarks(next)
      setLastRightClick({ before, after: next[country.name] })
    }
  }

  const getQuizLayer = () => {
    if (countryByCountry.quiz) return <CountryNumbers quiz={countryByCountry.quiz} onMove={countryByCountry.moveTo} />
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
      {isViewingLearning && (
        <LearningPopup
          marks={marks}
          quizzes={history.quizzes}
          notes={notes.notes}
          bests={bests.bests}
          onMarksChange={(next) => {
            changeMarks(next)
            markChanges.clear()
          }}
          onQuizzesChange={history.change}
          onNotesChange={notes.change}
          onBestsChange={bests.change}
          onClose={() => setIsViewingLearning(false)}
        />
      )}
      <main
        className={`${isHidingHover ? 'hiding-hover' : ''} ${isFinding ? 'finding' : ''}`}
        onContextMenu={(event) => event.preventDefault()}
      >
        <WorldMap
          camera={camera}
          hoveredCountry={isFinding ? null : hoveredCountry}
          outlinedCountries={highlightedCountries}
          getCountryClassName={getCountryClassName}
          layers={
            <>
              {getQuizLayer()}
              <TinyCountryRings countries={unansweredCountries} onClick={clickCountry} />
              {!isQuizzing && isShowingNames && <CountryNames countries={matchingCountries} />}
              {!isQuizzing && isShowingAreaProgressCards && <MapAreaProgressCards selected={filters.continent} marks={marks} masteredAreas={masteredAreas} onSelect={selectArea} />}
              <NoteLayer notes={notes} />
              <TutorialTarget />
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
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).{' '}
          <a href="https://github.com/keanngo/country-learn">{t('source')}</a>
        </small>
        <small className="credits coffee-link">
          <a href="https://buymeacoffee.com/keanngo" target="_blank">{t('buyMeACoffee')}</a>
        </small>
        <Stack className="top-left" gap={12}>
          {isQuizzing ? (
            <QuizHeading name={t(QUIZ_TYPE_NAMES[quizType], { ns: 'quizTypes' })} filters={filters} />
          ) : (
            <Title className="app-title" lh={1.55} textWrap="nowrap">
              Country Learn
            </Title>
          )}
        </Stack>
        {!isQuizzing && (
          <Stack className="bottom-left" gap={8}>
            <SelectedAreaProgressCards selected={filters.continent} marks={marks} masteredAreas={masteredAreas} onSelect={selectArea} />
          </Stack>
        )}
        {markChanges.answered.length > 0 && <ResultsCard markChanges={markChanges} />}
        <Stack className="top-right" gap={8}>
          <TutorialButton disabled={isQuizzing} />
          <ButtonDropdownMenu
            className="corner-button"
            label={t('language')}
            icon={<LanguageIcon />}
            value={i18n.language}
            options={Object.entries(LANGUAGE_NAMES).map(([value, name]) => ({ value, name }))}
            onChange={(language) => i18n.changeLanguage(language)}
          />
        </Stack>
        <Stack className="bottom-right" gap={8}>
          <DisplayOptions
            options={[
              { label: t('showLabels'), isChecked: isShowingNames, isDisabled: isQuizzing, onChange: setIsShowingNames },
              { label: t('showAreaProgressCards'), isChecked: isShowingAreaProgressCards, isDisabled: isQuizzing, onChange: setIsShowingAreaProgressCards },
              { label: t('showCountryCard'), isChecked: isShowingCountryCard, onChange: setIsShowingCountryCard },
              {
                label: t('showHoverDuringQuiz'),
                isChecked: isShowingHoverDuringQuiz,
                isDisabled: isFinding,
                onChange: setIsShowingHoverDuringQuiz,
              },
              { label: t('showNotes'), isChecked: notes.isShowing, isDisabled: isQuizzing, onChange: notes.changeIsShowing },
            ]}
          />
          <Button
            className="corner-button"
            aria-label={t('addNote')}
            aria-pressed={notes.isPlacing}
            leftSection={<NoteIcon />}
            disabled={!notes.isShowing}
            onClick={notes.togglePlacing}
          >
            {t('addNote')}
          </Button>
          <Button
            className="corner-button learning-button"
            aria-label={t('viewLearning')}
            leftSection={<LearningIcon />}
            onClick={() => setIsViewingLearning(true)}
          >
            {t('viewLearning')}
          </Button>
        </Stack>
        {!isQuizzing && (
          <QuizStartPanel
            quizType={quizType}
            filters={filters}
            marks={marks}
            bests={bests}
            matchCount={matchingCountries.length}
            quizSize={quizSize}
            shareLink={shareLink}
            canStart={canStartQuiz}
            onQuizTypeChange={setQuizType}
            onAreaChange={selectArea}
            onFiltersChange={changeFilters}
            onQuizSizeChange={setQuizSize}
            onStart={startQuiz}
          />
        )}
        {isShowingCountryCard && shownCountry && (
          <div className="country-card">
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
            shareLink={shareLink}
            onMove={countryByCountry.moveTo}
            onAnswer={countryByCountry.saveAnswer}
            onSubmit={countryByCountry.submit}
            onRetry={countryByCountry.retry}
            onRetryIncorrect={countryByCountry.retryIncorrect}
            onStart={startQuiz}
            onQuit={quitQuiz}
          />
        )}
        {nameThemAll.quiz && (
          <NameThemAllBar
            quiz={nameThemAll.quiz}
            shareLink={shareLink}
            onGuess={nameThemAll.guess}
            onGiveUp={nameThemAll.giveUp}
            onTryAgain={nameThemAll.tryAgain}
            onRetryIncorrect={nameThemAll.retryIncorrect}
            best={nameThemAll.best}
            isNewBest={bests.isNewBest}
            onQuit={quitQuiz}
          />
        )}
        {suddenDeath.quiz && (
          <SuddenDeathBar
            key={suddenDeath.quiz.id}
            quiz={suddenDeath.quiz}
            shareLink={shareLink}
            best={suddenDeath.best}
            isNewBest={bests.isNewBest}
            onAnswer={suddenDeath.answer}
            onNext={suddenDeath.moveToNext}
            onStart={startQuiz}
            onQuit={quitQuiz}
          />
        )}
        {findOnMap.quiz && (
          <FindOnMapBar
            quiz={findOnMap.quiz}
            shareLink={shareLink}
            best={findOnMap.best}
            isNewBest={bests.isNewBest}
            onNext={findOnMap.moveToNext}
            onStart={startQuiz}
            onQuit={quitQuiz}
          />
        )}
        {trueOrFalse.quiz && (
          <TrueOrFalseBar
            quiz={trueOrFalse.quiz}
            shareLink={shareLink}
            best={trueOrFalse.best}
            isNewBest={bests.isNewBest}
            onAnswer={trueOrFalse.answer}
            onNext={trueOrFalse.moveToNext}
            onStart={startQuiz}
            onQuit={quitQuiz}
          />
        )}
      </main>
    </div>
  )
}
