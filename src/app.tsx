import { useState } from 'react'
import type { Place } from './places'
import { WorldMap } from './world-map'

export const App = () => {
  const [hovered, setHovered] = useState<Place | null>(null)

  return (
    <>
      <WorldMap onHover={setHovered} />
      {hovered && (
        <div className="place-label">
          {hovered.code && <span className={`fi fi-${hovered.code.toLowerCase()}`} />}
          <div>
            <div>{hovered.name}</div>
            <small>{hovered.capital.join(', ')}</small>
          </div>
        </div>
      )}
    </>
  )
}
