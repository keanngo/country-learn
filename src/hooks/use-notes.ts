import { useState } from 'react'
import { useHotkeys } from '@mantine/hooks'
import { createNote, loadNotes, removeNote, saveNote, storeNotes, type Note } from '../notes'

export const useNotes = () => {
  const [notes, setNotes] = useState(loadNotes)
  const [isShowing, setIsShowing] = useState(true)
  const [isPlacing, setIsPlacing] = useState(false)
  const [newNote, setNewNote] = useState<Note | null>(null)
  const [openNoteId, setOpenNoteId] = useState<string | null>(null)

  useHotkeys([['Escape', () => setIsPlacing(false)]], [])

  const change = (next: Note[]) => {
    storeNotes(next)
    setNotes(next)
  }

  const close = () => {
    setNewNote(null)
    setOpenNoteId(null)
  }

  return {
    notes,
    shownNotes: newNote ? [...notes, newNote] : notes,
    isShowing,
    isPlacing,
    openNoteId,
    change,
    close,
    open: (note: Note) => setOpenNoteId(note.id),
    togglePlacing: () => setIsPlacing(!isPlacing),
    place: (position: Note['position']) => {
      const note = createNote(position)
      setNewNote(note)
      setOpenNoteId(note.id)
      setIsPlacing(false)
    },
    save: (note: Note, text: string) => {
      change(saveNote(notes, note, text))
      close()
    },
    remove: (note: Note) => {
      change(removeNote(notes, note))
      close()
    },
    changeIsShowing: (isShowingNotes: boolean) => {
      setIsShowing(isShowingNotes)
      setIsPlacing(false)
      close()
    },
  }
}

export type Notes = ReturnType<typeof useNotes>
