import { Mark } from './marks'

export const MARK_WEIGHTS: Record<Mark, number> = {
  [Mark.Prioritise]: 10,
  [Mark.Normal]: 1,
  [Mark.Learnt]: 0.1,
}

export const CORRECT_ANSWERS_TO_MOVE_UP: Record<Mark, number> = {
  [Mark.Prioritise]: 2,
  [Mark.Normal]: 1,
  [Mark.Learnt]: Infinity,
}

export const DEFAULT_QUIZ_SIZE = 5
export const NEXT_COUNTRY_DELAY_MS = 300
export const REAL_NAME_DELAY_MS = 1500
export const FALSE_NAME_NEAREST_COUNT = 5

export const CAMERA_PAN_MS = 1500
export const CLICKED_COUNTRY_SCREEN_FILL = 0.75
export const MAX_CLICK_ZOOM = 40
export const JUMP_ZOOM_SCALE = 0.375

export const AREA_PROGRESS_CARD_MAX_ZOOM = 1.5

export const SHIMMER_EVERY_MS = 5000

export const LABEL_TEXT_SIZE = 7
export const LABEL_MAX_TEXT_SIZE = 13
export const LABEL_GROWTH_WITH_ZOOM = 0.3

export const POPULATION_STOPS = [0, 1e5, 5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8, 2e8, 5e8, 1e9]
export const BEST_KNOWN_STEP = 5

export const COUNTRY_NUMBER_SIZE = 24

export const TINY_COUNTRY_MAX_SIZE = 5
export const TINY_COUNTRY_RING_SIZE = 16

export const RESULTS_VISIBLE_ROWS = 8
export const MARK_FILL_DELAY_MS = 400
export const MARK_FILL_STEP_MS = 150

export const LEARNING_RING_SIZE = 222
export const LEARNING_RING_THICKNESS = 26
export const COPIED_MESSAGE_MS = 2000

export const NOTE_ICON_SIZE = 12

export const TUTORIAL_CARD_WIDTH = 260

export const SHADE_STEP = 0.15
