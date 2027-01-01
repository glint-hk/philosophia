import { useRef, useState } from 'react'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { pathStatus } from '../hooks/usePathProgress'

export function PathPanel({ path, progress, onClose, onStep }) {
  const panelRef = useRef(null)
  const [shared, setShared] = useState('')
  useFocusTrap(panelRef, true)
  const { read, done, next } = pathStatus(path, progress)
  const total = path.steps.length

  async function copyLink() {
    const url = new URL(window.location.href)
    url.search = new URLSearchParams({ path: path.slug }).toString()
    try {
      await navigator.clipboard.writeText(url.href)
      setShared('Link copied')
    } catch {
      setShared('Copy the link from the address bar')
    }
  }

  return (
    <div ref={panelRef} className="constellation-panel path-panel" role="dialog" aria-modal="true" aria-labelledby="path-panel-title">
      <div className="panel-header">
        <h2 id="path-panel-title">{path.title}</h2>
        <button className="detail-close" onClick={onClose} aria-label="Close path">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <p className="path-intro">{path.note} <span>{done} of {total} read.</span></p>
      <ol className="path-steps">
        {path.steps.map(([name, why], i) => (
          <li key={name}>
            <button className="path-step" onClick={() => onStep(name)}>
              <span className={`path-number ${read.has(name) ? 'done' : ''}`} aria-hidden="true">{read.has(name) ? '✓' : i + 1}</span>
              <span>
                <span className="path-step-name">{name}{read.has(name) && <span className="sr-only"> (read)</span>}</span>
                <span className="path-why">{why}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="path-foot">
        <button className="btn-primary" onClick={() => onStep(next)}>{done === 0 ? 'Start' : done === total ? 'Read it again' : 'Continue'}</button>
        <button className="btn-ghost" onClick={copyLink}>Copy link</button>
        <span role="status">{shared}</span>
      </div>
    </div>
  )
}
