import { useState } from 'react'
import type { Country } from './countries'
import { WorldMap } from './world-map'

export const App = () => {
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null)

  return (
    <>
      <WorldMap onHover={setHoveredCountry} />
      {hoveredCountry && (
        <div className="country-label">
          <span className={`fi fi-${hoveredCountry.code.toLowerCase()}`} />
          <div>
            <div>{hoveredCountry.name}</div>
           {/* some countries have more than one capital */}
            <small>{hoveredCountry.capital.join(', ')}</small>
          </div>
        </div>
      )}
    </>
  )
}
