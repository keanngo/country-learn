import { projection } from '../hooks/use-camera'
import { useTutorial } from './use-tutorial'

export const TutorialTarget = () => {
  const { highlightedCountry } = useTutorial()
  if (!highlightedCountry) return null

  const [west, south, east, north] = highlightedCountry.bounds
  const [left, top] = projection([west, north])!
  const [right, bottom] = projection([east, south])!
  return <rect className="tutorial-target" x={left} y={top} width={right - left} height={bottom - top} />
}
