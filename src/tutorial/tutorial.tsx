import { Button, Group, Text, Tour } from '@mantine/core'
import { useWindowEvent } from '@mantine/hooks'
import { useTranslation } from 'react-i18next'
import { StopIcon } from '../main-page/icons'
import { TUTORIAL_CARD_WIDTH } from '../settings'
import { TUTORIAL_STEPS } from './tutorial-steps'
import './tutorial.css'

type TutorialProps = {
  step: number
  onNext: () => void
  onClose: () => void
}

export const Tutorial = ({ step, onNext, onClose }: TutorialProps) => {
  const { t } = useTranslation()
  const { action } = TUTORIAL_STEPS[step]

  const allowOnlyAction = (event: MouseEvent) => {
    const clicked = event.target as Element
    if (clicked.closest('.tutorial-card, .stop-tutorial-button')) return
    if (action?.menuButton && clicked.closest(action.menuButton)) return
    if (event.type === action?.event && clicked.closest(action.on)) onNext()
    else event.stopPropagation()
  }

  useWindowEvent('click', allowOnlyAction, { capture: true })
  useWindowEvent('contextmenu', allowOnlyAction, { capture: true })

  return (
    <>
      <Button className="stop-tutorial-button" variant="white" c="ink.6" leftSection={<StopIcon />} onClick={onClose}>
        {t('stopTutorial')}
      </Button>
      <Tour
        active
        step={step}
        onClose={onClose}
        classNames={{ tooltip: 'tutorial-card', navigation: 'tutorial-navigation' }}
        withOverlayInteraction={action !== undefined}
        withKeyboardNavigation={false}
        scrollToHandler={(target) => target.scrollIntoView({ block: 'nearest' })}
        withCloseButton={false}
        spotlightRadius={16}
        maxWidth={TUTORIAL_CARD_WIDTH}
        zIndex={250}
      >
        {TUTORIAL_STEPS.map(({ title, text, target, position, button }, index) => {
          const isLast = index === TUTORIAL_STEPS.length - 1
          return (
            <Tour.Step key={title} target={target} position={position} title={t(title)}>
              <Text>{t(text)}</Text>
              {button && (
                <Group mt="md" justify="flex-end">
                  <Button onClick={isLast ? onClose : onNext}>{t(button)}</Button>
                </Group>
              )}
            </Tour.Step>
          )
        })}
      </Tour>
    </>
  )
}
