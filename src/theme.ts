import { Button, colorsTuple, createTheme, darken, lighten } from '@mantine/core'
import { SHADE_STEP } from './settings'

const PALETTE = {
  ink: '#241e19',
  sea: '#def1f4',
  land: '#e9e1d3',
  orange: '#ffb84a',
  red: '#d9452f',
  green: '#8cc873',
}

const BASE_SHADE = 6

const getShades = (color: string) =>
  colorsTuple(
    Array.from({ length: 10 }, (_, shade) => {
      const amount = Math.abs(shade - BASE_SHADE) * SHADE_STEP
      if (shade === BASE_SHADE) return color
      return shade < BASE_SHADE ? lighten(color, amount) : darken(color, amount)
    }),
  )

export const theme = createTheme({
  fontFamily: "'Outfit Variable', system-ui, sans-serif",
  black: PALETTE.ink,
  primaryColor: 'ink',
  colors: Object.fromEntries(Object.entries(PALETTE).map(([name, color]) => [name, getShades(color)])),
  components: {
    Button: Button.extend({ defaultProps: { color: 'orange', autoContrast: true } }),
  },
})
