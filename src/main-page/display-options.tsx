import { Button, Checkbox, ColorSwatch, Group, Paper, Popover, Stack, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { DisplayIcon } from './icons'

const MARK_LEGEND = [
  { name: 'prioritise', color: 'red' },
  { name: 'learnt', color: 'green' },
  { name: 'normal', color: 'land' },
] as const

export const MarkLegendCard = () => {
  const { t } = useTranslation()
  return (
    <Paper className="mark-legend-card" radius={12}>
      <Text size="sm" c="ink.4">
        {t('rightClickACountry')}
      </Text>
      {MARK_LEGEND.map(({ name, color }) => (
        <Group key={name} gap={8} mt={4}>
          <ColorSwatch color={`var(--mantine-color-${color}-6)`} size={13} radius={4} withShadow={false} />
          <Text size="sm">{t(name)}</Text>
        </Group>
      ))}
    </Paper>
  )
}

type DisplayOption = {
  label: string
  isChecked: boolean
  isDisabled?: boolean
  onChange: (isChecked: boolean) => void
}

export const DisplayOptions = ({ options, hasLegendCard }: { options: DisplayOption[]; hasLegendCard: boolean }) => {
  const { t } = useTranslation()
  return (
    <Popover position="right-end" radius="lg" shadow="md" clickOutsideEvents={['pointerdown']}>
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
