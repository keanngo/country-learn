import { useState } from 'react'
import type { Country } from './countries'
import { WorldMap } from './world-map'

export const App = () => {
  // lets have app hold most the state that is passed between components
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)

  return (
    <>
      <WorldMap hoveredCountry={hoveredCountry} onHover={setHoveredCountry} />
      {hoveredCountry && (
        <div className="country-label">
          <span className={`fi fi-${hoveredCountry.code.toLowerCase()}`} />
          <div>
            <div>{hoveredCountry.name}</div>
           {/* some countries have more than one capital */}
            <small>{hoveredCountry.capitals.map((capital) => capital.name).join(', ')}</small>
          </div>
        </div>
      )}
    </>
  )
}
