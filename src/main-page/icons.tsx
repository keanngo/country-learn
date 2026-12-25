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

export const ShareIcon = () => (
  <Icon>
    <path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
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

export const StarIcon = () => (
  <svg className="star" aria-hidden="true" width="1.05em" height="1.05em" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z" />
  </svg>
)

export const TutorialIcon = () => (
  <Icon>
    <circle cx={12} cy={12} r={9} />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.8v.1" />
  </Icon>
)

export const StopIcon = () => (
  <Icon>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
)

export const LanguageIcon = () => (
  <Icon>
    <circle cx={12} cy={12} r={9} />
    <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
  </Icon>
)
