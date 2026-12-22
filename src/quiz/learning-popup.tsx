import { useState } from 'react'
import { Code, Modal } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { clearMarks, mergeMarks, type Marks } from '../marks'
import { clearNotes, mergeNotes, type Note } from '../notes'
import { COPIED_MESSAGE_MS } from '../settings'
import { clearQuizHistory, loadQuizHistory, mergeQuizHistory, storeQuizHistory } from './quiz-history'
import { clearBests, mergeBests, type Bests } from './sudden-death-bests'
import './quiz.css'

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
  const json = JSON.stringify({ marks, quizzes: history, notes, bests }, null, 2)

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
    await navigator.clipboard.writeText(json)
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
      opened
      onClose={onClose}
      title={
        <div className="quiz-history-actions">
          {t('learning')}
          <button onClick={exportLearning}>{t('export')}</button>
          <button onClick={() => setIsImporting(!isImporting)}>{t('import')}</button>
          <button className="delete-quizzes" onClick={removeAll}>
            {t('remove')} <span>🗑</span>
          </button>
          {isCopied && <span className="copied">{t('copied')}</span>}
        </div>
      }
      size="lg"
    >
      {isImporting && (
        <div className="quiz-history-import">
          <textarea
            aria-label={t('learningToImport')}
            placeholder={t('pasteLearning')}
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
          />
          {hasImportError && <span className="import-error">{t('importError')}</span>}
          <button onClick={importLearning}>{t('addToLearning')}</button>
        </div>
      )}
      <Code block>{json}</Code>
    </Modal>
  )
}
