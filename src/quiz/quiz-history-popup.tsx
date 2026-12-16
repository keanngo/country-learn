import { useState } from 'react'
import { Code, Modal } from '@mantine/core'
import { addToQuizHistory, clearQuizHistory, loadQuizHistory } from './quiz-history'
import './quiz.css'

const COPIED_MESSAGE_MS = 2000

export const QuizHistoryPopup = ({ onClose }: { onClose: () => void }) => {
  const [history, setHistory] = useState(loadQuizHistory)
  const [isCopied, setIsCopied] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState('')
  const json = JSON.stringify(history, null, 2)

  const removeAll = () => {
    if (!window.confirm('Delete all quizzes?')) return
    clearQuizHistory()
    setHistory([])
  }

  const exportHistory = async () => {
    await navigator.clipboard.writeText(json)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), COPIED_MESSAGE_MS)
  }

  const importHistory = () => {
    try {
      setHistory(addToQuizHistory(JSON.parse(importText)))
      setIsImporting(false)
      setImportText('')
      setImportError('')
    } catch {
      setImportError('That is not quiz JSON')
    }
  }

  return (
    <Modal
      opened
      onClose={onClose}
      title={
        <div className="quiz-history-actions">
          Quizzes
          <button onClick={exportHistory}>Export</button>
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
            aria-label="Quiz JSON to import"
            placeholder="Paste exported quiz JSON here"
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
          />
          {importError && <span className="import-error">{importError}</span>}
          <button onClick={importHistory}>Add to history</button>
        </div>
      )}
      <Code block>{json}</Code>
    </Modal>
  )
}
