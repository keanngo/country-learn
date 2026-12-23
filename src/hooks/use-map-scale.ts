import { useViewportSize } from '@mantine/hooks'
import { HEIGHT, WIDTH } from './use-camera'

export const useMapScale = () => {
  const { width, height } = useViewportSize()
  return Math.min(width / WIDTH, height / HEIGHT)
}
