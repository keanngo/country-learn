import { ColorSwatch, Group, Paper, Text } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { Mark, MARK_COLORS } from '../marks'

export const MarkLegendCard = () => {
  const { t } = useTranslation()
  return (
    <Paper className="mark-legend-card" radius={12}>
      <Text size="sm" c="ink.4">
        {t('rightClickToPrioritise')}
      </Text>
      {Object.values(Mark).map((mark) => (
        <Group key={mark} gap={8} mt={4}>
          <ColorSwatch color={`var(--mantine-color-${MARK_COLORS[mark]}-6)`} size={13} radius={4} withShadow={false} />
          <Text size="sm">{t(mark)}</Text>
        </Group>
      ))}
    </Paper>
  )
}
