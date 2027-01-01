import { useEffect, useRef, useState } from 'react'
import { ConceptCard } from './ConceptCard'

const STEP = 48

export function ConceptGrid({ visible, onClear, onSelect, onTraverse, constellation, onConstellationToggle }) {
  const [shown, setShown] = useState(STEP)
  const firstNew = useRef(null)

  // Keyboard users continue from the first of the cards that were just added
  useEffect(() => {
    if (firstNew.current === null) return
    document.querySelectorAll('.concept-grid .card-open')[firstNew.current]?.focus()
    firstNew.current = null
  }, [shown])

  if (!visible.length) {
    return (
      <div className="empty-state">
        <p>No ideas match.</p>
        <p className="empty-hint">Try another word, or start again from the whole collection.</p>
        <button className="hero-secondary" onClick={onClear}>Show all ideas</button>
      </div>
    )
  }

  const left = visible.length - shown
  return (
    <>
      <div className="concept-grid">
        {visible.slice(0, shown).map(concept => (
          <ConceptCard
            key={concept.name}
            concept={concept}
            onSelect={onSelect}
            onTraverse={onTraverse}
            inConstellation={Boolean(constellation[concept.name])}
            onConstellationToggle={onConstellationToggle}
          />
        ))}
      </div>
      {left > 0 && (
        <div className="grid-more">
          <button className="hero-secondary" onClick={() => { firstNew.current = shown; setShown(shown + STEP) }}>
            Show {Math.min(STEP, left)} more
          </button>
          <p>{shown} of {visible.length}</p>
        </div>
      )}
    </>
  )
}
