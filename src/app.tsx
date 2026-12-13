import { useEffect, useState } from 'react'
import type { Country } from './countries'
import { SidePanel } from './side-panel'
import { WorldMap } from './world-map'

export const App = () => {
  const [selected, setSelected] = useState<Country | null>(null)
  const [panelSide, setPanelSide] = useState<'left' | 'right'>('right')

  const close = () => setSelected(null)

  const select = (country: Country, clickX: number) => {
    setSelected(country)
    setPanelSide(clickX > window.innerWidth / 2 ? 'left' : 'right')
  }

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  return (
    <>
      <WorldMap selected={selected} onSelect={select} onSeaClick={close} />
      {selected && <SidePanel country={selected} side={panelSide} onClose={close} />}
    </>
  )
}
