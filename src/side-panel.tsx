import type { Country } from './countries'

type SidePanelProps = {
  country: Country
  side: 'left' | 'right'
  onClose: () => void
}

export const SidePanel = ({ country, side, onClose }: SidePanelProps) => (
  <aside className={`side-panel ${side}`}>
    <button onClick={onClose} aria-label="Close">
      ×
    </button>
    <span className={`flag fi fi-${country.code.toLowerCase()}`} />
    <h1>{country.name}</h1>
    <dl>
      <dt>{country.capital.length > 1 ? 'Capitals' : 'Capital'}</dt>
      <dd>{country.capital.join(', ')}</dd>
      <dt>Continent</dt>
      <dd>{country.continent}</dd>
    </dl>
  </aside>
)
