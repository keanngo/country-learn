import { useState } from 'react'
import {
  Button,
  ColorSwatch,
  Divider,
  Group,
  Modal,
  Progress,
  RingProgress,
  Stack,
  Table,
  Text,
  Textarea,
  Title,
} from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { countries } from '../countries/countries'
import { clearMarks, getMark, Mark, MARK_COLORS, mergeMarks, type Marks } from '../marks'
import { clearNotes, mergeNotes, type Note } from '../notes'
import { COPIED_MESSAGE_MS, LEARNING_RING_SIZE, LEARNING_RING_THICKNESS } from '../settings'
import { QUIZ_TYPE_NAMES, QuizType } from './quiz'
import { clearQuizHistory, loadQuizHistory, mergeQuizHistory, storeQuizHistory, type QuizRecord } from './quiz-history'
import { clearBests, mergeBests, type Bests } from './bests'
import './quiz.css'

const SHOWN_MARKS = [Mark.Prioritise, Mark.Normal, Mark.Learnt]

const LearningOverview = ({ marks, history }: { marks: Marks; history: QuizRecord[] }) => {
  const { t } = useTranslation()

  const markCounts = SHOWN_MARKS.map((mark) => ({
    mark,
    count: countries.filter((country) => getMark(marks, country) === mark).length,
  }))
  const ringSections = markCounts
    .filter(({ count }) => count > 0)
    .map(({ mark, count }) => ({ value: (count / countries.length) * 100, color: MARK_COLORS[mark] }))

  const quizCounts = Object.values(QuizType).map((type) => ({
    type,
    count: history.filter((quiz) => quiz.type === QUIZ_TYPE_NAMES[type]).length,
  }))
  const highestQuizCount = Math.max(1, ...quizCounts.map(({ count }) => count))

  return (
    <Group className="learning-overview" gap="var(--column-gap)" wrap="nowrap">
      <Group gap="var(--item-gap)" wrap="nowrap">
        <RingProgress
          visibleFrom="xs"
          size={LEARNING_RING_SIZE}
          thickness={LEARNING_RING_THICKNESS}
          sections={ringSections}
          sectionGap={ringSections.length > 1 ? 1 : 0}
          rootColor="transparent"
          m="calc(var(--ring-size) * -0.1)"
          style={{ '--rp-size': 'var(--ring-size)' }}
          label={
            <Stack gap={0} align="center">
              <Text fz="2.25em" fw={700} lh={1}>
                {countries.length}
              </Text>
              <Text fz="0.9em">{t('countries')}</Text>
            </Stack>
          }
        />
        <Table className="mark-counts" w="auto" fz="inherit" horizontalSpacing={5} withRowBorders={false} tabularNums>
          <Table.Tbody>
            {markCounts.map(({ mark, count }) => (
              <Table.Tr key={mark}>
                <Table.Td>
                  <ColorSwatch color={`var(--mantine-color-${MARK_COLORS[mark]}-6)`} size={16} radius={4} />
                </Table.Td>
                <Table.Td fz={22} fw={700}>
                  {count}
                </Table.Td>
                <Table.Td>{t(mark)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Group>
      <Divider orientation="vertical" color="ink.0" />
      <Stack gap={6} flex={1}>
        <Title order={3} fz="1.2em">
          {t('quizzesFinished', { count: history.length })}
        </Title>
        <Table className="quiz-counts" fz="inherit" horizontalSpacing={0} verticalSpacing="var(--row-gap)" withRowBorders={false} tabularNums>
          <Table.Tbody>
            {quizCounts.map(({ type, count }) => (
              <Table.Tr key={type}>
                <Table.Td fw={500}>{t(QUIZ_TYPE_NAMES[type], { ns: 'quizTypes' })}</Table.Td>
                <Table.Td w="100%" px="md">
                  <Progress
                    value={(count / highestQuizCount) * 100}
                    color="orange"
                    size={14}
                    radius="xl"
                    bg="transparent"
                    styles={{ section: { borderRadius: 'inherit' } }}
                    aria-hidden
                  />
                </Table.Td>
                <Table.Td fw={700} ta="right">
                  {count}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Stack>
    </Group>
  )
}

type LearningPopupProps = {
  marks: Marks
  notes: Note[]
  bests: Bests
  onMarksChange: (marks: Marks) => void
  onNotesChange: (notes: Note[]) => void
  onBestsChange: (bests: Bests) => void
  onClose: () => void
}

export const LearningPopup = ({ marks, notes, bests, onMarksChange, onNotesChange, onBestsChange, onClose }: LearningPopupProps) => {
  const { t } = useTranslation()
  const [history, setHistory] = useState(loadQuizHistory)
  const [isCopied, setIsCopied] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importText, setImportText] = useState('')
  const [hasImportError, setHasImportError] = useState(false)

  const removeAll = () => {
    if (!window.confirm(t('confirmRemoveLearning'))) return
    clearMarks()
    clearQuizHistory()
    clearNotes()
    clearBests()
    onMarksChange({})
    onNotesChange([])
    onBestsChange([])
    setHistory([])
  }

  const exportLearning = async () => {
    await navigator.clipboard.writeText(JSON.stringify({ marks, quizzes: history, notes, bests }, null, 2))
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), COPIED_MESSAGE_MS)
  }

  const importLearning = () => {
    try {
      const imported = JSON.parse(importText)
      const mergedMarks = mergeMarks(marks, imported.marks)
      const mergedNotes = mergeNotes(notes, imported.notes ?? [])
      const mergedBests = mergeBests(bests, imported.bests ?? [])
      const mergedHistory = mergeQuizHistory(history, imported.quizzes)
      storeQuizHistory(mergedHistory)
      setHistory(mergedHistory)
      onMarksChange(mergedMarks)
      onNotesChange(mergedNotes)
      onBestsChange(mergedBests)
      setIsImporting(false)
      setImportText('')
      setHasImportError(false)
    } catch {
      setHasImportError(true)
    }
  }

  return (
    <Modal
      className="learning-popup"
      opened
      centered
      size={880}
      xOffset={16}
      radius={20}
      padding="var(--popup-padding)"
      title={
        <Text span fz="1.5em" fw={600}>
          {t('learning')}
        </Text>
      }
      closeButtonProps={{ c: 'ink.6' }}
      onClose={onClose}
    >
      {isImporting ? (
        <Stack gap={8} align="flex-start">
          <Textarea
            w="100%"
            rows={4}
            aria-label={t('learningToImport')}
            placeholder={t('pasteLearning')}
            value={importText}
            error={hasImportError && t('importError')}
            onChange={(event) => setImportText(event.target.value)}
          />
          <Button onClick={importLearning}>{t('addToLearning')}</Button>
        </Stack>
      ) : (
        <LearningOverview marks={marks} history={history} />
      )}
      <Divider color="ink.0" mt="md" mb="sm" mx="calc(var(--popup-padding) * -1)" />
      <Group gap={8}>
        <Button color="ink.0" h={42} radius="xl" onClick={exportLearning}>
          {t('export')}
        </Button>
        <Button color="ink.0" h={42} radius="xl" onClick={() => setIsImporting(!isImporting)}>
          {t('import')}
        </Button>
        {isCopied && <Text c="green.9">{t('copied')}</Text>}
        <Button ml="auto" color="red" c="red.7" variant="subtle" h={42} radius="xl" onClick={removeAll}>
          {t('removeAll')}
        </Button>
      </Group>
    </Modal>
  )
}
