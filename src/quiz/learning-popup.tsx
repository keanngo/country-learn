import { useState } from 'react'
import { Code, Modal } from '@mantine/core'
import { clearMarks, mergeMarks, type Marks } from '../marks'
import { COPIED_MESSAGE_MS } from '../settings'
import { addToQuizHistory, clearQuizHistory, loadQuizHistory } from './quiz-history'
import './quiz.css'

type LearningPopupProps = {
  marks: Marks
  onMarksChange: (marks: Marks) => void
  onClose: () => void
}

export const LearningPopup = ({ marks, onMarksChange, onClose }: LearningPopupProps) => {
  const [history, setHistory] = useState(loadQuizHistory)
  const [isCopied, setIsCopied] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState('')
  const json = JSON.stringify({ marks, quizzes: history }, null, 2)

  const removeAll = () => {
    if (!window.confirm('Delete all marks and quizzes?')) return
    clearMarks()
    clearQuizHistory()
    onMarksChange({})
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
      setHistory(addToQuizHistory(imported.quizzes))
      onMarksChange(mergedMarks)
      setIsImporting(false)
      setImportText('')
      setImportError('')
    } catch {
      setImportError('That is not learning JSON')
    }
  }

  return (
    <Modal
      opened
      onClose={onClose}
      title={
        <div className="quiz-history-actions">
          Learning
          <button onClick={exportLearning}>Export</button>
          <button onClick={() => setIsImporting(!isImporting)}>Import</button>
          <button className="delete-quizzes" onClick={removeAll}>
            Remove <span>🗑</span>
          </button>
          {isCopied && <span className="copied">Copied to clipboard</span>}
        </div>
      }
      size="lg"
    >
      {isImporting && (
        <div className="quiz-history-import">
          <textarea
            aria-label="Learning JSON to import"
            placeholder="Paste exported learning JSON here"
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
          />
          {importError && <span className="import-error">{importError}</span>}
          <button onClick={importLearning}>Add to learning</button>
        </div>
      )}
      <Code block>{json}</Code>
    </Modal>
  )
}
