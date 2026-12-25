import { Button } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { TutorialIcon } from '../main-page/icons'
import { useTutorial } from './use-tutorial'

export const TutorialButton = ({ disabled }: { disabled: boolean }) => {
  const { t } = useTranslation()
  const { startTutorial } = useTutorial()
  return (
    <Button className="corner-button" aria-label={t('tutorial')} leftSection={<TutorialIcon />} disabled={disabled} onClick={startTutorial}>
      {t('tutorial')}
    </Button>
  )
}
