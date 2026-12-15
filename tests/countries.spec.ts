import { expect, test, type Locator } from '@playwright/test'
import countries from '../src/countries/countries.json' with { type: 'json' }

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
    await expect(page.locator('.country-label')).toHaveText(`${name} ${capitalNames}`, { useInnerText: true })
    await expect(page.locator('.capital')).toHaveCount(capitals.length)
  })
}

test('Show labels shows every name', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByLabel('Show labels')).toBeChecked()
  const names = countries.map((country) => country.name)

  for (const continent of [...new Set(countries.map((country) => country.continent)), '']) {
    await page.getByLabel('Continent').selectOption(continent)
    await expect(page.locator('.country-name')).toHaveText(names)
  }

  await page.getByLabel('Show labels').uncheck()
  await expect(page.locator('.country-name')).toHaveCount(0)
  await page.getByLabel('Show labels').check()

  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.locator('.country-name')).toHaveCount(0)
  await expect(page.getByLabel('Show labels')).toBeDisabled()
  await expect(page.getByLabel('Continent')).toBeDisabled()
})

test('a quiz', async ({ page }) => {
  // Makes the quiz pick the first five countries: Afghanistan, Albania, Algeria, Andorra and Angola.
  await page.addInitScript(() => (Math.random = () => 0))
  await page.goto('/')
  const map = page.locator('.world-map')
  const input = page.getByLabel('Country name')
  const previous = page.getByLabel('Previous country')
  const next = page.getByLabel('Next country')

  await page.getByRole('button', { name: 'Start quiz' }).click()
  await expect(page.locator('.country-number')).toHaveCount(5)
  await expect(page.locator('.progress')).toHaveText('Map')
  await expect(input).toHaveCount(0)
  await next.click()
  await expect(page.locator('.progress')).toHaveText('1 of 5')
  await expect(map).not.toHaveClass(/camera-panning/)
  await expect(previous).toBeDisabled()

  const land = await findLand(page.getByTestId('AF'))
  await page.mouse.move(land!.x, land!.y)
  await expect(page.getByTestId('AF')).toHaveCSS('pointer-events', 'auto')
  await expect(page.locator('.country-label')).toHaveCount(0)
  await expect(page.locator('.capital')).toHaveCount(1)
  const neighbourLand = await findLand(page.getByTestId('PK'))
  await page.mouse.move(neighbourLand!.x, neighbourLand!.y)
  await expect(page.locator('.country-label')).toContainText('Pakistan')

  await input.fill('Afghanistan')
  await input.press('Enter')
  await expect(input).toHaveValue('')
  await input.fill('Albenia')
  await next.click()
  await input.fill('Nigeria')
  await input.press('ArrowLeft')
  await expect(input).toHaveValue('Albenia')
  await input.press('ArrowRight')
  await expect(input).toHaveValue('Nigeria')
  await input.press('ArrowRight')
  await input.press('ArrowRight')
  await expect(page.locator('.progress')).toHaveText('5 of 5')
  await expect(next).toBeDisabled()
  await input.press('Enter')

  await expect(page.locator('.score')).toHaveText('2 out of 5')
  await expect(page.locator('.country.correct')).toHaveCount(2)
  await expect(page.locator('.result')).toHaveText('✗ No answer → Angola')
  await previous.click()
  await previous.click()
  await expect(page.locator('.result')).toHaveText('✗ Nigeria → Algeria')
  await previous.click()
  await expect(page.locator('.result')).toHaveText('✓ Albenia → Albania')

  await page.getByRole('button', { name: 'Back to map' }).click()
  await expect(page.getByRole('button', { name: 'Start quiz' })).toBeVisible()
})
