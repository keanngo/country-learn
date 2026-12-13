import { expect, test, type Locator } from '@playwright/test'
import countries from '../src/data/countries.json' with { type: 'json' }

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
