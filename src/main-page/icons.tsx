import type { ReactNode } from 'react'

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    aria-hidden="true"
    width={18}
    height={18}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
)

export const ChevronIcon = () => (
  <Icon>
    <path d="M6 9l6 6 6-6" />
  </Icon>
)

export const FiltersIcon = () => (
  <Icon>
    <path d="M3 7h9M18 7h3M3 17h3M12 17h9" />
    <circle cx={15} cy={7} r={3} />
    <circle cx={9} cy={17} r={3} />
  </Icon>
)

export const DisplayIcon = () => (
  <Icon>
    <path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0z" />
    <circle cx={12} cy={12} r={3} />
  </Icon>
)

export const NoteIcon = () => (
  <Icon>
    <circle cx={12} cy={12} r={9} />
    <path d="M12 8v8M8 12h8" />
  </Icon>
)

export const LearningIcon = () => (
  <Icon>
    <path d="M5 20v-7M12 20V4M19 20v-11" />
  </Icon>
)

export const LanguageIcon = () => (
  <Icon>
    <circle cx={12} cy={12} r={9} />
    <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
  </Icon>
)
