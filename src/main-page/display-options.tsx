import { Button, Checkbox, Popover, Stack, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { DisplayIcon } from './icons'
import { MarkLegendCard } from './mark-legend-card'

type DisplayOption = {
  label: string
  isChecked: boolean
  isDisabled?: boolean
  onChange: (isChecked: boolean) => void
}

export const DisplayOptions = ({ options, hasLegendCard }: { options: DisplayOption[]; hasLegendCard: boolean }) => {
  const { t } = useTranslation()
  return (
    <Popover position="left-end" radius="lg" shadow="md" clickOutsideEvents={['pointerdown']}>
      <Popover.Target>
        <Button className="corner-button" aria-label={t('displayOptions')} leftSection={<DisplayIcon />}>
          {t('displayOptions')}
        </Button>
      </Popover.Target>
      <Popover.Dropdown className="popup">
        <Stack gap="sm">
          <Text fw={600}>{t('displayOptions')}</Text>
          {options.map(({ label, isChecked, isDisabled, onChange }) => (
            <Checkbox
              key={label}
              label={label}
              checked={isChecked}
              disabled={isDisabled}
              onChange={(event) => onChange(event.currentTarget.checked)}
            />
          ))}
          {hasLegendCard && <MarkLegendCard />}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  )
}
