import { useState } from 'react'
import { Button, Group, Popover, Text, Textarea } from '@mantine/core'
import { Marker, useZoomPanContext } from 'react-simple-maps'
import type { Note } from './notes'
import { useTranslation } from 'react-i18next'
import { NOTE_ICON_SIZE } from './settings'
import type { Notes } from './hooks/use-notes'
import { EDGE_SPACE, MAP_BOTTOM, projection, WIDTH } from './hooks/use-camera'

const ICON_DRAWN_SIZE = 16

const NoteIcon = () => (
  <>
    <circle className="note-circle" r={8} />
    <rect className="note-mark" x={-1.25} y={-5} width={2.5} height={6} rx={1.25} />
    <circle className="note-mark" cy={4} r={1.4} />
  </>
)

type NoteMarkerProps = {
  note: Note
  isOpen: boolean
  onOpen: () => void
  onClose: () => void
  onSave: (text: string) => void
  onRemove: () => void
}

const NoteMarker = ({ note, isOpen, onOpen, onClose, onSave, onRemove }: NoteMarkerProps) => {
  const { t } = useTranslation()
  const isNew = note.savedAt === ''
  const [isEditing, setIsEditing] = useState(isNew)
  const [text, setText] = useState(note.text)
  const { k: zoom } = useZoomPanContext()

  const save = () => {
    setIsEditing(false)
    onSave(text)
  }

  const discard = () => {
    if (isNew) return onRemove()
    setText(note.text)
    setIsEditing(false)
  }

  const remove = () => {
    if (window.confirm(t('confirmRemoveNote'))) onRemove()
  }

  return (
    <Marker coordinates={note.position}>
      <Popover
        opened={isOpen}
        onDismiss={() => {
          setText(note.text)
          setIsEditing(false)
          onClose()
        }}
        clickOutsideEvents={['pointerdown']}
        trapFocus={isEditing}
        position="right"
        width={240}
        withArrow
        shadow="md"
      >
        <Popover.Target>
          <g className="note" transform={`scale(${NOTE_ICON_SIZE / ICON_DRAWN_SIZE / zoom})`} onClick={onOpen}>
            <NoteIcon />
          </g>
        </Popover.Target>
        <Popover.Dropdown className="note-popup">
          {isEditing ? (
            <Textarea
              aria-label={t('note')}
              autosize
              minRows={3}
              data-autofocus
              value={text}
              onChange={(event) => setText(event.currentTarget.value)}
            />
          ) : (
            <Text className="note-text">{note.text}</Text>
          )}
          <Group mt="sm" gap="xs">
            {isEditing ? (
              <>
                <Button size="xs" disabled={text.trim() === ''} onClick={save}>
                  {t('save')}
                </Button>
                <Button size="xs" variant="default" onClick={discard}>
                  {t('discard')}
                </Button>
              </>
            ) : (
              <>
                <Button size="xs" variant="default" onClick={() => setIsEditing(true)}>
                  {t('edit')}
                </Button>
                <Button size="xs" color="red" variant="light" onClick={remove}>
                  {t('remove')}
                </Button>
              </>
            )}
          </Group>
        </Popover.Dropdown>
      </Popover>
    </Marker>
  )
}

const PlaceNoteLayer = ({ onPlace }: { onPlace: (position: Note['position']) => void }) => (
  <rect
    className="place-note-layer"
    x={-EDGE_SPACE}
    y={0}
    width={WIDTH + 2 * EDGE_SPACE}
    height={MAP_BOTTOM}
    onClick={(event) => {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        event.currentTarget.getScreenCTM()!.inverse(),
      )
      onPlace(projection.invert!([point.x, point.y])!)
    }}
  />
)

export const NoteLayer = ({ notes }: { notes: Notes }) =>
  notes.isShowing && (
    <>
      {notes.shownNotes.map((note) => (
        <NoteMarker
          key={note.id}
          note={note}
          isOpen={note.id === notes.openNoteId}
          onOpen={() => notes.open(note)}
          onClose={notes.close}
          onSave={(text) => notes.save(note, text)}
          onRemove={() => notes.remove(note)}
        />
      ))}
      {notes.isPlacing && <PlaceNoteLayer onPlace={notes.place} />}
    </>
  )
