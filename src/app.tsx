import { useState } from 'react'
import { WorldMap, type Place } from './world-map'

export const App = () => {
  const [hovered, setHovered] = useState<Place | null>(null)

  return (
    <>
      <WorldMap onHover={setHovered} />
      {hovered && (
        <div className="place-label">
          {hovered.country && (
            <span className={`fi fi-${hovered.country.code.toLowerCase()}`} />
          )}
          <div>
            <div>{hovered.name}</div>
            {hovered.country && <small>{hovered.country.capital.join(', ')}</small>}
          </div>
        </div>
      )}
    </>
  )
}
