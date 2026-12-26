import { expect, test, type Locator, type Page } from '@playwright/test'
import countries from '../src/countries/countries.json' with { type: 'json' }
import regions from '../src/countries/regions.json' with { type: 'json' }

// Finds a spot on screen where the mouse would touch the country, and not the sea between its islands.
const findLand = (shape: Locator) =>
  shape.evaluate((path) => {
    const [pathData, matrix] = [path.getAttribute('d')!, (path as SVGPathElement).getScreenCTM()!]
    const islands = pathData.split('M').slice(1).map((outline) => {
      const points = outline.match(/-?[\d.]+,-?[\d.]+/g)!.map((point) => {
        const [x, y] = point.split(',').map(Number)
        return new DOMPoint(x, y).matrixTransform(matrix)
      })
      const xs = points.map(({ x }) => x)
      const ys = points.map(({ y }) => y)
      return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
    })
    const steps = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9]
    for (const { left, right, top, bottom } of islands) {
      for (const xStep of steps) {
        for (const yStep of steps) {
          const x = left + (right - left) * xStep
          const y = top + (bottom - top) * yStep
          if (document.elementFromPoint(x, y) === path) return { x, y }
        }
      }
    }
    return null
  })

const pick = async (page: Page, menu: string, option: string) => {
  await page.getByRole('button', { name: `${menu}:` }).click()
  await page.getByRole('menuitemradio', { name: new RegExp(`^${option}`) }).click()
}

const toggleFilters = (page: Page) => page.getByRole('button', { name: 'Filters' }).click()

const pickRegion = async (page: Page, region: string) => {
  await toggleFilters(page)
  await page.getByRole('group', { name: 'Region' }).getByRole('button', { name: new RegExp(`^${region} \\(`) }).click()
  await toggleFilters(page)
}

const toggleDisplayOptions = (page: Page) => page.getByRole('button', { name: 'Display options' }).click()

const setDisplayOption = async (page: Page, option: string, isChecked: boolean) => {
  await toggleDisplayOptions(page)
  await page.getByLabel(option).setChecked(isChecked)
  await toggleDisplayOptions(page)
}

const expectScore = async (page: Page, score: string, best: string) => {
  await expect(page.locator('.quiz-score .score')).toHaveText(score)
  await expect(page.locator('.quiz-score .best')).toHaveText(best)
}

const quit = async (page: Page) => {
  page.once('dialog', (confirm) => confirm.accept())
  await page.getByRole('button', { name: 'Quit' }).click()
}

const readLearning = (page: Page) =>
  page.evaluate(() => {
    const read = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null')
    return { marks: read('country-marks'), quizzes: read('quiz-history'), notes: read('map-notes'), bests: read('quiz-bests') }
  })

test('there are 197 countries', () => {
  expect(countries).toHaveLength(197)
})

for (const { code, name, capitals } of countries) {
  test(`click and hover ${name}`, async ({ page }) => {
    await page.goto('/')
    // Australia has two shapes. The first is the main one.
    const shape = page.getByTestId(code).first()
    const map = page.locator('.world-map')

    await shape.dispatchEvent('click')
    await expect(map).toHaveClass(/camera-panning/)
    await expect(map).not.toHaveClass(/camera-panning/)

    const land = await findLand(shape)
    expect(land, 'the country should be on screen after clicking it').not.toBeNull()
    await page.mouse.move(land!.x, land!.y)

    const capitalNames = capitals.map((capital) => capital.name).join(', ')
    await expect(page.locator('.country-card')).toHaveText(`${name} ${capitalNames}`, { useInnerText: true })
    await expect(page.locator('.capital')).toHaveCount(capitals.length)
  })
}

test('Show labels shows every name in the picked continent and region', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.country-name')).toHaveCount(countries.length)

  for (const continent of [...new Set(countries.map((country) => country.continent))]) {
    await pick(page, 'Area', continent)
    const inContinent = countries.filter((country) => country.continent === continent)
    await expect(page.locator('.country-name')).toHaveText(inContinent.map((country) => country.name))

    for (const region of regions.filter((region) => region.continent === continent)) {
      await pickRegion(page, region.name)
      const names = countries.filter((country) => country.region === region.name).map((country) => country.name)
      await expect(page.locator('.country-name')).toHaveText(names)
    }
  }

  await pick(page, 'Area', 'World')
  await expect(page.locator('.country-name')).toHaveText(countries.map((country) => country.name))
  await toggleFilters(page)
  await expect(page.getByRole('group', { name: 'Region' })).toHaveCount(0)
  await toggleFilters(page)

  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.locator('.country-name')).toHaveCount(0)
  await expect(page.locator('.quiz-start-panel')).toHaveCount(0)
  await toggleDisplayOptions(page)
  await expect(page.getByLabel('Show labels')).toBeDisabled()
})

test('area progress cards select an area, highlight it and count learnt countries', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    const brazil = { mark: 'learnt', correctInQuiz: [], updatedAt: '2000-01-01T00:00:00.000Z' }
    localStorage.setItem('country-marks', JSON.stringify({ Brazil: brazil }))
  })
  await page.reload()
  const map = page.locator('.world-map')
  const mapCards = page.locator('.map-area-progress-card')
  const worldCard = page.locator('.bottom-left .area-progress-card')
  const highlighted = page.locator('.country.matching')

  await expect(mapCards).toHaveCount(6)
  await expect(worldCard).toHaveText(['World1/197'])
  await expect(highlighted).toHaveCount(0)

  await mapCards.filter({ hasText: 'South America' }).getByRole('button').click()
  await expect(map).not.toHaveClass(/camera-panning/)
  await expect(worldCard).toHaveText(['World1/197'])
  await expect(mapCards).toHaveCount(0)
  await expect(highlighted).toHaveCount(11)

  await worldCard.click()
  await expect(map).not.toHaveClass(/camera-panning/)
  await expect(worldCard).toHaveText(['World1/197'])
  await expect(mapCards).toHaveCount(6)
  await expect(highlighted).toHaveCount(0)

  await setDisplayOption(page, 'Show continent progress', false)
  await expect(mapCards).toHaveCount(0)
  await expect(worldCard).toHaveText(['World1/197'])
})

test('Show country details hides the card on hover when unticked', async ({ page }) => {
  await page.goto('/')
  const land = await findLand(page.getByTestId('BR'))
  await page.mouse.move(land!.x, land!.y)
  await expect(page.locator('.country-card')).toContainText('Brazil')

  await setDisplayOption(page, 'Show country details', false)
  await page.mouse.move(land!.x, land!.y + 1)
  await expect(page.locator('.country-card')).toHaveCount(0)
})

test('a filtered quiz asks only matching countries', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => (Math.random = () => 0))
  const startQuiz = page.getByRole('button', { name: 'Start quiz' })
  const minPopulation = page.getByRole('slider', { name: 'Min population' })
  const maxPopulation = page.getByRole('slider', { name: 'Max population' })

  await pick(page, 'Quiz type', 'Country by country')
  await pick(page, 'Area', 'Europe')
  await toggleFilters(page)
  await minPopulation.focus()
  for (let i = 0; i < 4; i++) await minPopulation.press('ArrowRight')
  await maxPopulation.focus()
  for (let i = 0; i < 4; i++) await maxPopulation.press('ArrowLeft')
  await expect(page.locator('.best-known-range')).toHaveText('all 197')
  await expect(page.locator('.population-range')).toHaveText('2M – 50M')
  await toggleFilters(page)

  const matching = countries.filter(
    (country) => country.continent === 'Europe' && country.population >= 2e6 && country.population <= 5e7,
  )
  await expect(page.locator('.match-count')).toHaveText(`${matching.length} countries`)
  await expect(page.locator('.country.matching')).toHaveCount(matching.length)

  await page.getByLabel('Countries in quiz', { exact: true }).fill('')
  await expect(startQuiz).toBeDisabled()
  await page.getByLabel('Countries in quiz', { exact: true }).fill('3')
  await startQuiz.click()
  await expect(page.locator('.country-number')).toHaveCount(3)
  const askedCodes = await page.locator('.country.asked').evaluateAll((shapes) =>
    shapes.map((shape) => shape.getAttribute('data-testid')),
  )
  expect(askedCodes).toHaveLength(3)
  await expect(page.locator('.quiz-heading')).toHaveText('Country by countryEuropePopulation 2M – 50M')
  for (const code of askedCodes) expect(matching.map((country) => country.code)).toContain(code)

  await quit(page)
  await toggleFilters(page)
  await page.getByRole('slider', { name: 'Best-known countries' }).press('Home')
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(page.locator('.best-known-range')).toHaveText('all 197')
  await expect(page.locator('.population-range')).toHaveText('Min – Max')
  await expect(page.getByRole('button', { name: 'Area: Europe' })).toBeVisible()
  await expect(page.locator('.match-count')).toHaveText('46 countries')
  await expect(page.getByLabel('Countries in quiz', { exact: true })).toHaveValue('3')
  await toggleFilters(page)

  await pick(page, 'Area', 'World')
  await toggleFilters(page)
  await minPopulation.focus()
  for (let i = 0; i < 12; i++) await minPopulation.press('ArrowRight')
  await expect(page.locator('.match-count')).toHaveText('2 countries')
  await toggleFilters(page)
  await expect(startQuiz).toBeDisabled()
  await page.getByRole('button', { name: 'Fewer countries in quiz' }).click()
  await expect(startQuiz).toBeEnabled()
})

test('a quiz', async ({ page }) => {
  // Makes the quiz pick the first five countries, numbered left to right: Andorra, Algeria, Angola, Albania and Afghanistan.
  await page.goto('/')
  await page.evaluate(() => {
    let calls = 0
    Math.random = () => ++calls / 1e9
  })
  const map = page.locator('.world-map')
  const input = page.getByLabel('Country name')
  const number = (text: string) => page.locator('.country-number').filter({ has: page.locator('text', { hasText: text }) })
  const submittedAnswer = (text: string) => number(text).locator('.submitted-answer')

  await pick(page, 'Quiz type', 'Country by country')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.locator('.country-number')).toHaveCount(5)
  await expect(page.locator('.current-number')).toHaveText('1')
  await expect(page.getByTestId('AD')).toHaveClass(/current/)
  await expect(map).not.toHaveClass(/camera-panning/)
  await expect(page.locator('.quiz-heading')).toHaveText('Country by countryWorld')

  const land = await findLand(page.getByTestId('AF'))
  await page.mouse.move(land!.x, land!.y)
  await expect(page.getByTestId('AF')).toHaveCSS('pointer-events', 'auto')
  await expect(page.locator('.country-card')).toHaveCount(0)
  await expect(page.locator('.capital')).toHaveCount(1)
  await expect(page.getByTestId('PK')).toHaveCSS('pointer-events', 'none')
  await setDisplayOption(page, 'Show hover during quiz', true)
  const neighbourLand = await findLand(page.getByTestId('PK'))
  await page.mouse.move(neighbourLand!.x, neighbourLand!.y)
  await expect(page.locator('.country-card')).toContainText('Pakistan')
  await page.mouse.click(neighbourLand!.x, neighbourLand!.y)
  await expect(map).not.toHaveClass(/camera-panning/)
  await expect(page.locator('.current-number')).toHaveText('1')

  await input.focus()
  await expect(page.getByTestId('AD')).not.toHaveClass(/answered/)
  await input.fill('Andorra')
  await input.press('Enter')
  await expect(input).toHaveValue('')
  await expect(page.getByTestId('AD')).toHaveClass(/answered/)
  await expect(page.getByTestId('DZ')).not.toHaveClass(/answered/)
  await input.fill('Nigeria')
  await number('3').locator('text').click()
  await expect(submittedAnswer('1')).toHaveText('Andorra')
  await expect(submittedAnswer('2')).toHaveText('Nigeria')
  await input.press('ArrowRight')
  await input.fill('Albenia')
  await input.press('ArrowLeft')
  await expect(input).toHaveValue('')
  await input.press('ArrowLeft')
  await expect(input).toHaveValue('Nigeria')
  await input.press('ArrowRight')
  await input.press('ArrowRight')
  await input.press('ArrowRight')
  await expect(page.locator('.current-number')).toHaveText('5')
  await input.press('Enter')

  await expect(page.locator('.score')).toHaveText('2 out of 5')
  await expect(page.locator('.country.correct')).toHaveCount(2)
  await expect(page.locator('.result')).toHaveText('✗ No answer → Afghanistan')
  await expect(submittedAnswer('5')).toHaveCount(0)
  await number('4').locator('text').click()
  await expect(page.locator('.result')).toHaveText('✓ Albenia → Albania')
  await expect(submittedAnswer('4')).toHaveText('Albenia')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.result')).toHaveText('✗ Nigeria → Algeria')

  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('.score')).toHaveCount(0)
  await expect(page.locator('.country.correct')).toHaveCount(0)
  await expect(page.locator('.country-number')).toHaveCount(5)
  await expect(page.locator('.current-number')).toHaveText('1')
  await expect(input).toHaveValue('')
  await expect(page.getByTestId('AD')).toHaveClass(/current/)
  await page.getByRole('button', { name: 'Submit' }).click()
  await expect(page.locator('.score')).toHaveText('0 out of 5')

  await page.getByRole('button', { name: 'Back to map' }).click()
  await expect(page.getByRole('button', { name: 'Start quiz' })).toBeVisible()
})

test('a sudden-death quiz', async ({ page }) => {
  // Makes the quiz ask countries in A to Z order: Afghanistan, Albania, Algeria.
  await page.goto('/')
  await page.evaluate(() => (Math.random = () => 0))
  const input = page.getByLabel('Country name')
  const map = page.locator('.world-map')
  const expectToBeZoomedTo = async (code: string) => {
    const [shape, area] = [(await page.getByTestId(code).boundingBox())!, (await map.boundingBox())!]
    expect(shape.width > area.width * 0.15 || shape.height > area.height * 0.15, `the camera should be zoomed to ${code}`).toBe(true)
  }

  await expect(page.getByRole('button', { name: 'Quiz type: Sudden death' })).toBeVisible()
  await expect(page.getByLabel('Countries in quiz')).toHaveCount(0)
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expectScore(page, '0 in a row', 'Best –')
  await expect(page.getByTestId('AF')).toHaveClass(/current/)
  await expect(map).not.toHaveClass(/camera-panning/)
  await expectToBeZoomedTo('AF')

  await input.press('Enter')
  await expect(page.getByTestId('AF')).toHaveClass(/current/)
  await input.fill('Afghanistan')
  await input.press('Enter')
  await expect(page.getByTestId('AF')).toHaveClass(/named/)
  await expectScore(page, '1 in a row', 'Best –')
  await expect(page.getByTestId('AL')).toHaveClass(/current/)
  await expect(input).toHaveValue('')
  await expectToBeZoomedTo('AL')

  await input.fill('Albenia')
  await input.press('Enter')
  await expect(page.getByTestId('DZ')).toHaveClass(/current/)
  await input.fill('Nigeria')
  await input.press('Enter')
  await expect(page.locator('.result')).toHaveText('✗ Nigeria → Algeria')
  await expect(page.getByTestId('DZ')).toHaveClass(/missed/)
  await expect(page.getByTestId('NG')).toHaveClass(/guessed/)
  await expect(page.getByText('New best!')).toBeVisible()
  await expectScore(page, '2 in a row', 'Best 2')
  await expect(map).not.toHaveClass(/camera-panning/)
  const [afghanistan, area] = [(await page.getByTestId('AF').boundingBox())!, (await map.boundingBox())!]
  expect(afghanistan.width < area.width * 0.05, 'the camera should be back on the whole world').toBe(true)
  await page.getByRole('button', { name: 'Back to map' }).click()

  await page.reload()
  const learning = await readLearning(page)
  expect(learning.quizzes[0]).toMatchObject({
    type: 'Sudden death',
    numCountries: 3,
    right: ['Afghanistan', 'Albania'],
    wrong: ['Algeria'],
  })
  const worldFilters = { continent: 'World', region: null, population: { min: null, max: null }, bestKnown: 197 }
  expect(learning.quizzes[0].filters).toEqual(worldFilters)
  expect(learning.bests).toEqual([{ type: 'Sudden death', filters: worldFilters, best: 2, quizId: learning.quizzes[0].id }])

  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expectScore(page, '0 in a row', 'Best 2')
  await quit(page)
  await expect(page.locator('.quiz-start-panel')).toBeVisible()
})

test('a find-on-map quiz', async ({ page }) => {
  // Makes the quiz ask countries in A to Z order: Afghanistan, Albania, Algeria.
  await page.goto('/')
  await page.evaluate(() => (Math.random = () => 0))
  const map = page.locator('.world-map')
  const askedName = page.locator('.asked-name')
  const clickCountry = async (code: string) => {
    const land = await findLand(page.getByTestId(code))
    await page.mouse.click(land!.x, land!.y)
  }

  await pick(page, 'Quiz type', 'Find on map')
  await expect(page.getByLabel('Countries in quiz')).toHaveCount(0)
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(askedName).toHaveText('Afghanistan')
  await expectScore(page, '0 in a row', 'Best –')
  await toggleDisplayOptions(page)
  await expect(page.getByLabel('Show hover during quiz')).toBeDisabled()
  await toggleDisplayOptions(page)
  await expect(map).not.toHaveClass(/camera-panning/)
  const before = await page.getByTestId('AF').boundingBox()

  await clickCountry('AF')
  await expect(page.getByTestId('AF')).toHaveClass(/\bnamed\b/)
  await expect(page.locator('.country-card')).toHaveCount(0)
  await expect(page.locator('.capital')).toHaveCount(0)
  await expect(askedName).toHaveText('Albania')
  await expectScore(page, '1 in a row', 'Best –')
  expect(await page.getByTestId('AF').boundingBox()).toEqual(before)
  await clickCountry('AF')
  await expect(askedName).toHaveText('Albania')

  await clickCountry('BR')
  await expect(page.locator('.result')).toHaveText('✗ Brazil → Albania')
  await expect(page.getByTestId('AL')).toHaveClass(/missed/)
  await expect(page.getByTestId('BR')).toHaveClass(/guessed/)
  await expect(page.getByText('New best!')).toBeVisible()
  await expectScore(page, '1 in a row', 'Best 1')

  await page.reload()
  await pick(page, 'Quiz type', 'Find on map')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expectScore(page, '0 in a row', 'Best 1')
  page.once('dialog', (confirm) => confirm.dismiss())
  await page.getByRole('button', { name: 'Quit' }).click()
  await expect(askedName).toBeVisible()
  await quit(page)
  await expect(page.locator('.quiz-start-panel')).toBeVisible()
})

test('both main quizzes change marks, and a change can be turned off and on', async ({ page }) => {
  // Makes the quizzes ask countries in A to Z order: Afghanistan, Albania, Algeria, Andorra.
  await page.goto('/')
  await page.evaluate(() => (Math.random = () => 0))
  const input = page.getByLabel('Country name')
  const rows = page.locator('.results-card li')
  const updatedCount = page.locator('.updated-count')
  const map = page.locator('.world-map')
  const markButton = (name: string) => page.locator('.results-card').getByRole('button', { name })
  const clickCountry = async (code: string) => {
    const land = await findLand(page.getByTestId(code))
    await page.mouse.click(land!.x, land!.y)
  }

  await page.getByRole('button', { name: 'Start quiz' }).click()
  for (const [code, name] of [['AF', 'Afghanistan'], ['AL', 'Albania'], ['DZ', 'Nigeria']]) {
    await expect(page.getByTestId(code)).toHaveClass(/current/)
    await input.fill(name)
    await input.press('Enter')
  }
  await expect(rows).toHaveText(['Algeria ✗ MissedPrioritise', 'Albania Learnt', 'Afghanistan Learnt'])
  await expect(updatedCount).toHaveText('Updated 3 marks')

  await markButton('Afghanistan').click()
  await expect(markButton('Afghanistan')).toHaveAttribute('aria-pressed', 'false')
  await expect(updatedCount).toHaveText('Updated 2 marks')
  await markButton('Afghanistan').click()
  await expect(updatedCount).toHaveText('Updated 3 marks')
  await markButton('Albania').click()
  await expect(updatedCount).toHaveText('Updated 2 marks')
  await page.getByRole('button', { name: 'Back to map' }).click()
  await expect(page.locator('.results-card')).toHaveCount(0)
  await expect(page.getByTestId('DZ')).toHaveClass(/prioritise/)

  await pick(page, 'Quiz type', 'Find on map')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(map).not.toHaveClass(/camera-panning/)
  for (const [code, name] of [['AF', 'Afghanistan'], ['AL', 'Albania'], ['DZ', 'Algeria'], ['BR', 'Andorra']]) {
    await expect(page.locator('.asked-name')).toHaveText(name)
    await clickCountry(code)
  }
  await expect(rows).toHaveText(['Andorra ✗ MissedPrioritise', 'Algeria Needs 1 more correct', 'Albania Learnt', 'Afghanistan No change'])
  await expect(updatedCount).toHaveText('Updated 2 marks')
  await markButton('Albania').click()
  await expect(updatedCount).toHaveText('Updated 1 mark')

  await page.reload()
  await expect(page.locator('.results-card')).toHaveCount(0)
  const { marks } = await readLearning(page)
  expect(marks).toMatchObject({
    Afghanistan: { mark: 'learnt', correctInQuiz: [] },
    Algeria: { mark: 'prioritise', correctInQuiz: ['Find on map'] },
    Andorra: { mark: 'prioritise', correctInQuiz: [] },
  })
  await page.getByRole('button', { name: 'View learning' }).click()
  await expect(page.locator('.mark-counts tr')).toHaveText(['2Prioritise', '194Normal', '1Learnt'])
  await page.locator('.mantine-Modal-close').click()
  await expect(page.getByTestId('AF')).toHaveClass(/learnt/)
  await expect(page.getByTestId('AL')).not.toHaveClass(/learnt|prioritise/)
  await expect(page.getByTestId('DZ')).toHaveClass(/prioritise/)
  await expect(page.getByTestId('AD')).toHaveClass(/prioritise/)
})

test.describe('on a sideways phone', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true })

  test('a true-or-false quiz', async ({ page }) => {
    // 0 asks countries in A to Z order and shows real names. 0.99 shows the last false name.
    const setRandom = (value: number) => page.evaluate((next) => (Math.random = () => next), value)
    const message = page.locator('.result')
    const tap = (name: string) => page.getByRole('button', { name, exact: true }).tap()

    await page.goto('/')
    await setRandom(0)
    await pick(page, 'Quiz type', 'True or false')
    await expect(page.getByLabel('Countries in quiz')).toHaveCount(0)
    await tap('Start quiz')
    await expect(message).toHaveText('Is this Afghanistan?')
    await expect(page.getByTestId('AF')).toHaveClass(/current/)
    await expectScore(page, '0 in a row', 'Best –')

    await setRandom(0.99)
    await tap('True')
    await expect(message).toHaveText('✓ Afghanistan')
    await expect(page.getByTestId('AF')).toHaveClass(/named/)
    await expect(message).toHaveText('Is this Vatican City?')
    await expect(page.getByTestId('AL')).toHaveClass(/current/)
    await tap('False')
    await expect(message).toHaveText('✓ Not Vatican City → Albania')
    await expect(message).toHaveText('Is this Tunisia?')
    await tap('True')
    await expect(message).toHaveText('✗ Not Tunisia → Algeria')
    await expect(page.getByTestId('DZ')).toHaveClass(/missed/)
    await expect(page.getByTestId('TN')).toHaveClass(/guessed/)
    await expect(page.getByText('New best!')).toBeVisible()
    await expectScore(page, '2 in a row', 'Best 2')
    await tap('Back to map')

    await page.reload()
    const learning = await readLearning(page)
    expect(learning.quizzes[0]).toMatchObject({
      type: 'True or false',
      numCountries: 3,
      right: ['Afghanistan', 'Albania'],
      wrong: ['Algeria'],
    })
    expect(learning.bests).toMatchObject([{ type: 'True or false', best: 2, quizId: learning.quizzes[0].id }])
    await tap('View learning')
    await expect(page.getByRole('heading', { name: '1 quiz finished' })).toBeVisible()
    await page.getByRole('dialog').locator('.mantine-Modal-close').tap()

    await setRandom(0)
    await pick(page, 'Quiz type', 'True or false')
    await tap('Start quiz')
    await tap('False')
    await expect(message).toHaveText('✗ It is Afghanistan')
    await tap('New quiz')
    page.once('dialog', (confirm) => confirm.dismiss())
    await tap('Quit')
    await expect(message).toHaveText('Is this Afghanistan?')
    page.once('dialog', (confirm) => confirm.accept())
    await tap('Quit')
    await expect(page.locator('.quiz-start-panel')).toBeVisible()
  })
})

test('a name-them-all quiz', async ({ page }) => {
  await page.goto('/')
  const input = page.getByLabel('Country name')
  const asked = countries
    .filter((country) => country.continent === 'Oceania')
    .toSorted((a, b) => a.knownRank - b.knownRank)
    .slice(0, 5)

  await pick(page, 'Area', 'Oceania')
  await toggleFilters(page)
  await page.getByRole('slider', { name: 'Best-known countries' }).press('Home')
  await expect(page.locator('.best-known-range')).toHaveText('top 5')
  await toggleFilters(page)
  await pick(page, 'Quiz type', 'Name them all')
  await expect(page.getByLabel('Countries in quiz')).toHaveCount(0)
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.locator('.quiz-start-panel')).toHaveCount(0)
  await expectScore(page, '0 / 5', 'Best –')
  for (const { code } of asked) await expect(page.getByTestId(code).first()).toHaveClass(/unnamed/)
  await expect(page.locator('.country-name')).toHaveCount(0)

  await input.fill(asked[0].name)
  await input.press('Enter')
  await expect(input).toHaveValue('')
  await expectScore(page, '1 / 5', 'Best –')
  await expect(page.getByTestId(asked[0].code).first()).toHaveClass(/\bnamed\b/)
  await expect(page.locator('.country-name')).toHaveText([asked[0].name])

  await input.fill('France')
  await input.press('Enter')
  await expect(input).toHaveValue('France')
  await expectScore(page, '1 / 5', 'Best –')

  await input.fill(asked[0].name)
  await input.press('Enter')
  await expect(page.getByText('Already named')).toBeVisible()
  await expectScore(page, '1 / 5', 'Best –')

  await page.getByRole('button', { name: 'Give up' }).click()
  await expectScore(page, '1 out of 5', 'Best 1')
  await expect(page.getByText('New best!')).toBeVisible()
  for (const { code } of asked.slice(1)) await expect(page.getByTestId(code).first()).toHaveClass(/missed/)
  await expect(page.locator('.country-name')).toHaveCount(5)
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()

  await page.getByRole('button', { name: 'Retry incorrect' }).click()
  await expect(page.locator('.quiz-score')).toHaveText('0 / 4')
  await expect(page.getByTestId(asked[0].code).first()).not.toHaveClass(/named/)
  await page.getByRole('button', { name: 'Give up' }).click()
  await expect(page.locator('.quiz-score')).toHaveText('0 out of 4')
  await expect(page.getByText('New best!')).toHaveCount(0)

  await page.getByRole('button', { name: 'Back to map' }).click()
  await expect(page.locator('.quiz-start-panel')).toBeVisible()
})

test('tiny countries left in Find on map and Name them all get a ring to click', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => (Math.random = () => 0))
  const map = page.locator('.world-map')
  const ring = (code: string) => page.getByTestId(`ring-${code}`)
  await expect(page.locator('.tiny-country-ring')).toHaveCount(0)

  await pick(page, 'Area', 'Oceania')
  await pickRegion(page, 'Micronesia')
  await pick(page, 'Quiz type', 'Find on map')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(map).not.toHaveClass(/camera-panning/)
  await expect(page.locator('.asked-name')).toHaveText('Kiribati')
  await expect(ring('NR')).toBeVisible()
  await ring('KI').click()
  await expect(page.locator('.asked-name')).toHaveText('Marshall Islands')
  await expect(ring('KI')).toHaveCount(0)
  await ring('NR').click()
  await expect(page.locator('.result')).toHaveText('✗ Nauru → Marshall Islands')
  await expect(page.locator('.tiny-country-ring')).toHaveCount(0)
  await page.getByRole('button', { name: 'Back to map' }).click()

  await pick(page, 'Area', 'Europe')
  await pick(page, 'Quiz type', 'Name them all')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(map).not.toHaveClass(/camera-panning/)
  await expect(ring('MC')).toBeVisible()
  await expect(ring('FR')).toHaveCount(0)
  await page.getByLabel('Country name').fill('Malta')
  await page.getByLabel('Country name').press('Enter')
  await expect(ring('MT')).toHaveCount(0)
  await ring('SM').click()
  await expect(map).not.toHaveClass(/camera-panning/)
  await expect(ring('SM')).toHaveCount(0)
})

test('clicking Qatar under the ring round Bahrain picks Qatar', async ({ page }) => {
  await page.goto('/')
  await pick(page, 'Area', 'Asia')
  await expect(page.locator('.world-map')).not.toHaveClass(/camera-panning/)
  await page.evaluate(() => (Math.random = () => 0))
  await pick(page, 'Quiz type', 'Find on map')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.getByTestId('ring-BH')).toBeVisible()

  const qatar = (await page.getByTestId('QA').boundingBox())!
  await page.mouse.click(qatar.x + qatar.width / 2, qatar.y + qatar.height / 2)
  await expect(page.locator('.result')).toContainText('✗ Qatar')
})

test('a shared link opens with its quiz and filters picked, and a score can be shared', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const share = async () => {
    await page.getByRole('button', { name: 'Share' }).click()
    await expect(page.getByText('Copied to clipboard')).toBeVisible()
    const text = await page.evaluate(() => navigator.clipboard.readText())
    return { message: text.slice(0, text.indexOf(' http')), link: text.slice(text.indexOf('http')) }
  }

  await page.goto('/')
  await pick(page, 'Area', 'Asia')
  await pickRegion(page, 'Central Asia')
  await pick(page, 'Quiz type', 'Name them all')
  const setup = await share()
  expect(setup.message).toBe('Try this out!')

  await page.goto(setup.link)
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('button', { name: 'Quiz type: Name them all' })).toBeVisible()
  await expect(page.locator('.area-button')).toContainText('Central Asia')
  await expect(page.locator('.match-count')).toHaveText('5 countries')

  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.getByRole('button', { name: 'Share' })).toHaveCount(0)
  await page.getByLabel('Country name').fill('Kazakhstan')
  await page.getByLabel('Country name').press('Enter')
  await page.getByRole('button', { name: 'Give up' }).click()
  expect(await share()).toEqual({ message: 'I got 1 out of 5. Can you beat me?', link: setup.link })

  await page.getByRole('button', { name: 'Retry incorrect' }).click()
  await page.getByRole('button', { name: 'Give up' }).click()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Share' })).toHaveCount(0)

  await page.goto('/?quiz=name-them-all&continent=Atlantis')
  await expect(page.getByRole('button', { name: 'Quiz type: Sudden death' })).toBeVisible()
  await expect(page.locator('.match-count')).toHaveText('197 countries')
  await expect(page).toHaveURL('/')
})

test.describe('tutorial', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  const isReady = (page: Page) => expect(page.locator('.world-map')).not.toHaveClass(/camera-panning/)

  test('walks a new person through a practice quiz and leaves nothing behind', async ({ page }) => {
    await page.goto('/')
    const card = page.locator('.tutorial-card')
    await expect(card).toContainText('Welcome to Country Learn')
    await card.getByRole('button', { name: 'Continue' }).click()

    await expect(card).toContainText('Pick an area')
    await isReady(page)
    await expect(page.getByRole('button', { name: 'Start quiz' }).click({ timeout: 500 })).rejects.toThrow()
    await page.locator('[data-area="Oceania"]').click()

    await expect(card).toContainText('Select a quiz type')
    await page.getByRole('button', { name: 'Quiz type: Sudden death' }).click()
    await page.getByRole('menuitemradio', { name: /^True or false/ }).click()
    await expect(card).toContainText('Select a quiz type')
    await page.getByRole('menuitemradio', { name: /^Find on map/ }).click()

    await expect(card).toContainText('Start a quiz')
    await isReady(page)
    await page.getByRole('button', { name: 'Start quiz' }).click()

    await expect(card).toContainText('Find Australia')
    const highlighted = (await page.locator('.tutorial-target').boundingBox())!
    await page.mouse.click(highlighted.x + highlighted.width / 2, highlighted.y + highlighted.height / 2)

    await expect(card).toContainText('Tutorial quiz complete!')
    await expect(page.getByRole('button', { name: 'Australia: Learnt' })).toBeVisible()
    await card.getByRole('button', { name: 'Next' }).click()

    await expect(card).toContainText('Click Back to map')
    await page.getByRole('button', { name: 'Back to map' }).click()

    await expect(card).toContainText('Right-click New Zealand')
    await isReady(page)
    const newZealand = (await findLand(page.getByTestId('NZ')))!
    await page.mouse.click(newZealand.x, newZealand.y, { button: 'right' })

    await expect(card).toContainText('See your progress')
    await page.getByRole('button', { name: 'View learning' }).click()

    await expect(card).toContainText('Master an area')
    await expect(page.locator('.learning-popup .mastery-table')).toHaveCount(1)
    await expect(page.locator('.mastery-table [data-area="South America"]')).toHaveText('South America212/1212/1212/12')
    await page.getByRole('button', { name: 'Stop tutorial' }).click({ trial: true })
    await page.getByRole('button', { name: 'Remove all' }).press('Enter')
    await expect(page.locator('.mastery-table [data-area="South America"]')).toHaveText('South America212/1212/1212/12')
    await expect(page.getByTestId('NZ')).toHaveClass(/prioritise/)
    await card.getByRole('button', { name: 'Next' }).click()

    await expect(card).toContainText('You’re ready')
    await card.getByRole('button', { name: 'Done' }).click()
    await expect(page.locator('.mastery-table')).toHaveCount(0)

    await expect(card).toHaveCount(0)
    await expect(page.getByTestId('NZ')).not.toHaveClass(/prioritise/)
    await expect(page.getByRole('button', { name: 'Quiz type: Sudden death' })).toBeVisible()
    await expect(page.locator('.match-count')).toHaveText('197 countries')
    expect(await readLearning(page)).toEqual({ marks: null, quizzes: null, notes: null, bests: null })

    await page.reload()
    await expect(page.getByRole('button', { name: 'Start quiz' })).toBeVisible()
    await expect(card).toHaveCount(0)
  })

  test('can be stopped partway, and does not start with parameters or saved progress', async ({ page }) => {
    const card = page.locator('.tutorial-card')
    await page.goto('/?quiz=find-on-map&continent=Asia')
    await expect(page.getByRole('button', { name: 'Quiz type: Find on map' })).toBeVisible()
    await expect(card).toHaveCount(0)

    const marks = { France: { mark: 'learnt', correctInQuiz: [], updatedAt: '2026-01-01T00:00:00.000Z' } }
    await page.evaluate((saved) => localStorage.setItem('country-marks', saved), JSON.stringify(marks))
    await page.goto('/')
    await expect(page.getByTestId('FR')).toHaveClass(/learnt/)
    await expect(card).toHaveCount(0)

    await page.getByRole('button', { name: 'Tutorial' }).click()
    await expect(card).toContainText('Welcome to Country Learn')
    await card.getByRole('button', { name: 'Continue' }).click()
    await expect(card).toContainText('Pick an area')
    await expect(page.getByTestId('FR')).not.toHaveClass(/learnt/)
    await isReady(page)
    await page.locator('[data-area="Oceania"]').click()
    await pick(page, 'Quiz type', 'Find on map')
    await page.getByRole('button', { name: 'Start quiz' }).click()
    await expect(card).toContainText('Find Australia')
    await page.getByRole('button', { name: 'Stop tutorial' }).click()

    await expect(card).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Start quiz' })).toBeVisible()
    await expect(page.getByTestId('FR')).toHaveClass(/learnt/)
    expect((await readLearning(page)).marks).toEqual(marks)
  })

  const exits: Record<string, (page: Page) => Promise<unknown>> = {
    'Stop tutorial': (page) => page.getByRole('button', { name: 'Stop tutorial' }).click(),
    Escape: (page) => page.keyboard.press('Escape'),
    'a reload': (page) => page.reload(),
    'leaving and going back': (page) => page.goto('about:blank').then(() => page.goBack()),
    'closing the tab': (page) => page.close(),
  }

  for (const [name, exit] of Object.entries(exits)) {
    test(`never changes real progress when it ends by ${name}`, async ({ page, context }) => {
      const updatedAt = '2026-01-01T00:00:00.000Z'
      const filters = { continent: 'Asia', region: null, population: { min: null, max: null }, bestKnown: 197 }
      const quiz = { id: 'q1', finishedAt: updatedAt, type: 'Sudden death', filters, numCountries: 1, retryIncorrectOfId: null, right: ['Japan'], wrong: [] }
      const saved = {
        'country-marks': JSON.stringify({
          Brazil: { mark: 'prioritise', correctInQuiz: [], updatedAt },
          Australia: { mark: 'prioritise', correctInQuiz: ['q1'], updatedAt },
        }),
        'quiz-history': JSON.stringify([quiz]),
        'map-notes': JSON.stringify([{ id: 'n1', position: [10, 10], text: 'my note', savedAt: updatedAt }]),
        'quiz-bests': JSON.stringify([{ type: 'Sudden death', filters, best: 1, quizId: 'q1' }]),
        'tutorial-seen': 'true',
      }
      const readSaved = (open: Page) => open.evaluate(() => ({ ...localStorage }))
      const card = page.locator('.tutorial-card')

      await page.goto('/?quiz=find-on-map')
      await page.evaluate((entries) => Object.entries(entries).forEach(([key, value]) => localStorage.setItem(key, value)), saved)
      await page.goto('/')
      await page.getByRole('button', { name: 'Tutorial', exact: true }).click()
      await card.getByRole('button', { name: 'Continue' }).click()
      await expect(page.getByTestId('BR')).toHaveClass(/learnt/)
      await isReady(page)
      await page.locator('[data-area="Oceania"]').click()
      await pick(page, 'Quiz type', 'Find on map')
      await page.getByRole('button', { name: 'Start quiz' }).click()
      await expect(card).toContainText('Find Australia')
      await isReady(page)
      const highlighted = (await page.locator('.tutorial-target').boundingBox())!
      await page.mouse.click(highlighted.x + highlighted.width / 2, highlighted.y + highlighted.height / 2)
      await expect(card).toContainText('Tutorial quiz complete!')
      expect(await readSaved(page)).toEqual(saved)

      await exit(page)
      const open = page.isClosed() ? await context.newPage() : page
      if (page.isClosed()) await open.goto('/')
      await expect(open.locator('.tutorial-card')).toHaveCount(0)
      await expect(open.getByTestId('BR')).toHaveClass(/prioritise/)
      expect(await readSaved(open)).toEqual(saved)

      const algeria = (await findLand(open.getByTestId('DZ')))!
      await open.mouse.click(algeria.x, algeria.y, { button: 'right' })
      await expect(open.getByTestId('DZ')).toHaveClass(/prioritise/)
      const { marks } = await readLearning(open)
      expect(Object.keys(marks)).toEqual(['Brazil', 'Australia', 'Algeria'])
    })
  }
})

test('a continent is mastered after a perfect Sudden death and Find on map, while all its countries are learnt', async ({ page }) => {
  await page.goto('/')
  const southAmerica = countries.filter(({ continent }) => continent === 'South America')
  const card = page.locator('.map-area-progress-card').filter({ hasText: 'South America' })
  const worldCard = page.locator('.bottom-left .area-progress-card')
  const input = page.getByLabel('Country name')
  const masteryRow = page.locator('.mastery-table tr').filter({ hasText: 'South America' })
  const expectMastery = async (text: string, numStars: number) => {
    await page.getByRole('button', { name: 'View learning' }).click()
    await expect(masteryRow).toHaveText(text)
    await expect(masteryRow.locator('.star')).toHaveCount(numStars)
    await page.locator('.mantine-Modal-close').click()
  }

  await pick(page, 'Area', 'South America')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  for (const _ of southAmerica) {
    const code = await page.locator('.country.current').first().getAttribute('data-testid')
    await input.fill(southAmerica.find((country) => country.code === code)!.name)
    await input.press('Enter')
    await expect(page.locator(`.country.current[data-testid="${code}"]`)).toHaveCount(0)
    await expect(page.locator('.country.current').or(page.getByRole('button', { name: 'Back to map' })).first()).toBeVisible()
  }
  await page.getByRole('button', { name: 'Back to map' }).click()
  await worldCard.click()
  await expect(card).toHaveText('South America12/12')
  await expectMastery('South America2/3112/1212/120/12', 0)

  await pick(page, 'Area', 'South America')
  await pick(page, 'Quiz type', 'Find on map')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.locator('.world-map')).not.toHaveClass(/camera-panning/)
  for (const _ of southAmerica) {
    const asked = await page.locator('.asked-name').innerText()
    const { code } = southAmerica.find(({ name }) => name === asked)!
    const land = (await findLand(page.getByTestId(code)))!
    await page.mouse.click(land.x, land.y)
    await expect(page.locator('.asked-name').filter({ hasText: asked })).toHaveCount(0)
  }
  await page.getByRole('button', { name: 'Back to map' }).click()
  await worldCard.click()
  await expect(card).toHaveText('South AmericaMastered')
  await expectMastery('South America212/1212/1212/12', 1)

  await page.reload()
  await expect(card).toHaveText('South AmericaMastered')
  await expect(worldCard).toHaveText('World12/197')

  const brazil = (await findLand(page.getByTestId('BR')))!
  await page.mouse.click(brazil.x, brazil.y, { button: 'right' })
  await expect(card).toHaveText('South America11/12')
  await expectMastery('South America2/3211/1212/1212/12', 0)
})

test('a finished quiz shows in View learning after a reload', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await page.evaluate(() => (Math.random = () => 0))
  const viewLearning = page.getByRole('button', { name: 'View learning' })
  const dialog = page.getByRole('dialog')
  const quizCounts = page.locator('.quiz-counts tr')

  await pick(page, 'Quiz type', 'Country by country')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(viewLearning).toBeVisible()
  await page.getByLabel('Country name').fill('Andorra')
  await page.getByRole('button', { name: 'Submit' }).click()
  await expect(page.locator('.score')).toHaveText('1 out of 5')
  await page.getByRole('button', { name: 'Retry incorrect' }).click()
  await expect(page.locator('.country-number')).toHaveCount(4)
  await page.getByRole('button', { name: 'Submit' }).click()
  await expect(page.locator('.score')).toHaveText('0 out of 4')
  await page.getByRole('button', { name: 'Back to map' }).click()

  await page.reload()
  await viewLearning.click()
  await expect(page.locator('.mark-counts tr')).toHaveText(['0Prioritise', '197Normal', '0Learnt'])
  await expect(page.getByRole('heading', { name: '2 quizzes finished' })).toBeVisible()
  await expect(quizCounts).toHaveText(['Sudden death0', 'Find on map0', 'Name them all0', 'True or false0', 'Country by country2'])
  const { quizzes: history } = await readLearning(page)
  expect(history).toHaveLength(2)
  const [retry, first] = history
  expect(first.id).toMatch(/^[a-z0-9]{12}$/)
  expect(first).toMatchObject({
    type: 'Country by country',
    filters: { continent: 'World', region: null, population: { min: null, max: null }, bestKnown: 197 },
    numCountries: 5,
    retryIncorrectOfId: null,
    right: ['Andorra'],
    wrong: ['Afghanistan', 'Albania', 'Algeria', 'Angola'],
  })
  expect(retry).toMatchObject({
    filters: first.filters,
    numCountries: 4,
    retryIncorrectOfId: first.id,
    right: [],
    wrong: ['Afghanistan', 'Albania', 'Algeria', 'Angola'],
  })

  await dialog.getByRole('button', { name: 'Export' }).click()
  await expect(dialog.getByText('Copied to clipboard')).toBeVisible()
  expect(JSON.parse(await page.evaluate(() => navigator.clipboard.readText()))).toEqual({ marks: {}, quizzes: history, notes: [], bests: [] })

  const older = { ...first, id: 'olderquiz001', finishedAt: '2000-01-01T00:00:00.000Z' }
  const newer = { ...first, id: 'newerquiz001', finishedAt: '2999-01-01T00:00:00.000Z' }
  await dialog.getByRole('button', { name: 'Import' }).click()
  await dialog.getByLabel('Learning JSON to import').fill(JSON.stringify([older, first, newer]))
  await dialog.getByRole('button', { name: 'Add to learning' }).click()
  await expect(dialog.getByText('That is not learning JSON')).toBeVisible()
  await dialog.getByLabel('Learning JSON to import').fill(JSON.stringify({ marks: {}, quizzes: [older, first, newer] }))
  await dialog.getByRole('button', { name: 'Add to learning' }).click()
  await expect(page.getByRole('heading', { name: '4 quizzes finished' })).toBeVisible()
  expect((await readLearning(page)).quizzes.map(({ id }: { id: string }) => id)).toEqual(['newerquiz001', retry.id, first.id, 'olderquiz001'])

  page.once('dialog', (confirm) => confirm.accept())
  await dialog.getByRole('button', { name: 'Remove all' }).click()
  await expect(page.getByRole('heading', { name: '0 quizzes finished' })).toBeVisible()
  expect(await readLearning(page)).toEqual({ marks: {}, quizzes: [], notes: [], bests: [] })
  await dialog.locator('.mantine-Modal-close').click()
  await expect(dialog).toHaveCount(0)
})

test('a name-them-all quiz on one region', async ({ page }) => {
  await page.goto('/')
  const centralAsia = countries.filter((country) => country.region === 'Central Asia')

  await pick(page, 'Area', 'Asia')
  await pickRegion(page, 'Central Asia')
  await expect(page.locator('.match-count')).toHaveText('5 countries')
  await pick(page, 'Quiz type', 'Name them all')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expectScore(page, '0 / 5', 'Best –')
  await expect(page.locator('.country.unnamed')).toHaveCount(5)
  for (const { code } of centralAsia) await expect(page.getByTestId(code)).toHaveClass(/unnamed/)

  await quit(page)
  await pick(page, 'Area', 'Europe')
  await expect(page.locator('.match-count')).toHaveText('46 countries')
  await pickRegion(page, 'Western Europe')
  await expect(page.getByRole('button', { name: 'Area: Western Europe' })).toBeVisible()
  await pickRegion(page, 'All regions')
  await expect(page.getByRole('button', { name: 'Area: Europe' })).toBeVisible()
  await expect(page.locator('.match-count')).toHaveText('46 countries')
})

test('right-click prioritises a country, and marks survive a reload and merge on import', async ({ page }) => {
  await page.goto('/')
  const brazil = page.getByTestId('BR')
  const dialog = page.getByRole('dialog')
  const rightClick = async (shape: Locator) => {
    const land = await findLand(shape)
    await page.mouse.click(land!.x, land!.y, { button: 'right' })
  }
  const rightClickBrazil = () => rightClick(brazil)
  const importMark = async (mark: string, updatedAt: string) => {
    await page.getByRole('button', { name: 'View learning' }).click()
    await dialog.getByRole('button', { name: 'Import' }).click()
    await dialog.getByLabel('Learning JSON to import').fill(JSON.stringify({ marks: { Brazil: { mark, correctInQuiz: [], updatedAt } }, quizzes: [] }))
    await dialog.getByRole('button', { name: 'Add to learning' }).click()
    await dialog.locator('.mantine-Modal-close').click()
  }

  await rightClickBrazil()
  await expect(brazil).toHaveClass(/prioritise/)
  await expect(brazil).toHaveCSS('fill', 'rgb(184, 59, 40)')
  await page.mouse.move(0, 0)
  await rightClickBrazil()
  await expect(brazil).not.toHaveClass(/prioritise/)
  await rightClickBrazil()
  await expect(brazil).toHaveClass(/prioritise/)
  await rightClick(page.getByTestId('AR'))
  await expect(page.getByTestId('AR')).toHaveClass(/prioritise/)
  await rightClickBrazil()
  await expect(brazil).toHaveClass(/prioritise/)
  await page.reload()
  await expect(brazil).toHaveClass(/prioritise/)

  await pick(page, 'Quiz type', 'Name them all')
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.locator('.world-map')).not.toHaveClass(/camera-panning/)
  await expect(brazil).not.toHaveClass(/prioritise/)
  await setDisplayOption(page, 'Show hover during quiz', true)
  await rightClickBrazil()
  await quit(page)
  await expect(page.locator('.world-map')).not.toHaveClass(/camera-panning/)
  await expect(brazil).toHaveClass(/prioritise/)

  await importMark('normal', '2998-01-01T00:00:00.000Z')
  await expect(brazil).not.toHaveClass(/learnt|prioritise/)
  await importMark('prioritise', '2000-01-01T00:00:00.000Z')
  await expect(brazil).not.toHaveClass(/prioritise/)
  await importMark('prioritise', '2999-01-01T00:00:00.000Z')
  await expect(brazil).toHaveClass(/prioritise/)

  await importMark('learnt', '3000-01-01T00:00:00.000Z')
  await expect(brazil).toHaveClass(/learnt/)
  await rightClickBrazil()
  await expect(brazil).toHaveClass(/prioritise/)
  await rightClickBrazil()
  await expect(brazil).toHaveClass(/learnt/)
})

test('a note is added, kept after a reload, edited and removed', async ({ page }) => {
  await page.goto('/')
  const addNote = page.getByRole('button', { name: 'Add note' })
  const notes = page.locator('.note')
  const noteBox = page.getByLabel('Note', { exact: true })
  const map = page.locator('.world-map')
  const box = (await map.boundingBox())!
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 }

  await addNote.click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.place-note-layer')).toHaveCount(0)

  await addNote.click()
  await page.mouse.click(center.x, center.y)
  await expect(page.locator('.place-note-layer')).toHaveCount(0)
  await expect(notes).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled()
  await page.getByRole('button', { name: 'Discard' }).click()
  await expect(notes).toHaveCount(0)

  await addNote.click()
  await page.mouse.click(center.x, center.y)
  await noteBox.fill('Not saved')
  await page.mouse.click(center.x - 200, center.y)
  await expect(notes).toHaveCount(0)

  await addNote.click()
  await page.mouse.click(center.x, center.y)
  await noteBox.fill('Niger is the big one, Nigeria is on the coast')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(noteBox).toHaveCount(0)

  await page.reload()
  await expect(notes).toHaveCount(1)
  await notes.click()
  await expect(page.getByText('Niger is the big one, Nigeria is on the coast')).toBeVisible()
  await page.getByRole('button', { name: 'Edit' }).click()
  await noteBox.fill('Niger is inland')
  await page.getByRole('button', { name: 'Discard' }).click()
  await expect(page.getByText('Niger is the big one, Nigeria is on the coast')).toBeVisible()
  await page.getByRole('button', { name: 'Edit' }).click()
  await noteBox.fill('Niger is')
  await page.locator('.note-text, .note-popup').first().click()
  await noteBox.click()
  await page.keyboard.type(' inland')
  await page.getByRole('button', { name: 'Save' }).click()

  const learning = await readLearning(page)
  expect(learning.notes).toHaveLength(1)
  expect(learning.notes[0].text).toBe('Niger is inland')

  await setDisplayOption(page, 'Show notes', false)
  await expect(notes).toHaveCount(0)
  await expect(addNote).toBeDisabled()
  await setDisplayOption(page, 'Show notes', true)
  await page.getByRole('button', { name: 'Start quiz' }).click()
  await toggleDisplayOptions(page)
  await expect(page.getByLabel('Show notes')).toBeDisabled()
  await toggleDisplayOptions(page)
  await expect(addNote).toBeEnabled()
  await quit(page)

  await notes.click()
  page.once('dialog', (confirm) => confirm.accept())
  await page.getByRole('button', { name: 'Remove' }).click()
  await expect(notes).toHaveCount(0)
})

test('the language menu translates the app and is remembered', async ({ page }) => {
  await page.goto('/')
  await pick(page, 'Language', '中文')
  await expect(page.getByRole('button', { name: '开始测验' })).toBeVisible()
  await page.getByRole('button', { name: '测验类型:' }).click()
  await expect(page.getByRole('menuitemradio', { name: /^逐个作答/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menuitemradio')).toHaveCount(0)
  await expect(page.locator('.map-area-progress-card').filter({ hasText: '亚洲' })).toBeVisible()
  const land = await findLand(page.getByTestId('BR'))
  await page.mouse.move(land!.x, land!.y)
  await expect(page.locator('.country-card')).toContainText('巴西')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')

  await page.reload()
  await expect(page.getByRole('button', { name: '开始测验' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await pick(page, '语言', 'English')
  await expect(page.getByRole('button', { name: 'Start quiz' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('a sudden-death quiz in Chinese', async ({ page }) => {
  // Makes the quiz ask countries in A to Z order: Afghanistan, Albania.
  await page.goto('/')
  await page.evaluate(() => (Math.random = () => 0))
  await pick(page, 'Language', '中文')
  await page.getByRole('button', { name: '开始测验' }).click()
  const input = page.getByLabel('国家名称')

  await expect(page.getByTestId('AF')).toHaveClass(/current/)
  await input.fill('阿富汗')
  await input.press('Enter')
  await expectScore(page, '连续答对 1 个', '最佳 –')

  await expect(page.getByTestId('AL')).toHaveClass(/current/)
  await input.fill('尼日利亚')
  await input.press('Enter')
  await expect(page.locator('.result')).toHaveText('✗ 尼日利亚 → 阿尔巴尼亚')
  await expect(page.locator('.results-title')).toHaveText('已作答 2 个国家')
  await expect(page.getByRole('button', { name: '返回地图' })).toBeVisible()
})
