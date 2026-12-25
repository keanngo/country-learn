import { getStorage } from './storage'

const STORAGE_KEY = 'map-notes'

export type Note = {
  id: string
  position: [longitude: number, latitude: number]
  text: string
  savedAt: string
}

export const loadNotes = (): Note[] => JSON.parse(getStorage().getItem(STORAGE_KEY) ?? '[]')

export const storeNotes = (notes: Note[]) => getStorage().setItem(STORAGE_KEY, JSON.stringify(notes))

export const clearNotes = () => getStorage().removeItem(STORAGE_KEY)

export const createNote = (position: Note['position']): Note => ({
  id: crypto.randomUUID(),
  position,
  text: '',
  savedAt: '',
})

export const saveNote = (notes: Note[], note: Note, text: string): Note[] => {
  const saved = { ...note, text, savedAt: new Date().toISOString() }
  return notes.some(({ id }) => id === note.id)
    ? notes.map((other) => (other.id === note.id ? saved : other))
    : [...notes, saved]
}

export const removeNote = (notes: Note[], note: Note) => notes.filter(({ id }) => id !== note.id)

export const mergeNotes = (notes: Note[], imported: Note[]) => {
  if (!Array.isArray(imported)) throw new Error('Not a list of notes')
  return [...notes, ...imported.filter((note) => !notes.some(({ id }) => id === note.id))]
}
