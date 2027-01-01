import { useState, useRef } from 'react'
import { toPlainText, toMarkdown, toObsidian } from '../utils/copyFormats'
import { categoryColor } from '../utils/categories'
import { useFocusTrap } from '../hooks/useFocusTrap'

const REL_COLORS = {
  opposes: 'rel-opposes',
  extends: 'rel-extends',
  parallel: 'rel-parallel',
  resolves: 'rel-resolves',
}

const DIFF_LABELS = { 1: 'Introductory', 2: 'Intermediate', 3: 'Advanced' }

function DiffDots({ level, className = '' }) {
  return (
    <div className={`detail-diff ${className}`} title={DIFF_LABELS[level]}>
      {[1,2,3].map(i => (
        <span key={i} className={`diff-dot${i > (level || 0) ? ' empty' : ''}`} />
      ))}
    </div>
  )
}

export function DetailPanel({
  concept,
  onClose,
  onTraverse,
  onRelatedClick,
  inConstellation,
  onConstellationToggle,
  path,
  onPathStep,
  onPathOpen,
}) {
  const [copied, setCopied] = useState(null)
  const [copyError, setCopyError] = useState(false)
  const panelRef = useRef(null)
  useFocusTrap(panelRef, Boolean(concept))

  if (!concept) return null

  const stepIndex = path ? path.steps.findIndex(([name]) => name === concept.name) : -1
  const previous = path?.steps[stepIndex - 1]?.[0]
  const next = stepIndex >= 0 ? path.steps[stepIndex + 1]?.[0] : null

  const color = categoryColor(concept.category)

  async function copy(format) {
    let text
    if (format === 'plain') text = toPlainText(concept)
    else if (format === 'markdown') text = toMarkdown(concept)
    else text = toObsidian(concept)

    try {
      await navigator.clipboard.writeText(text)
      setCopyError(false)
      setCopied(format)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <div
      ref={panelRef}
      className="detail-panel"
      style={{ '--cat-color': color }}
      role="dialog"
      aria-modal="true"
      aria-label={`${concept.name} details`}
    >
      <div className="detail-header">
        <button className="detail-close" onClick={onClose} aria-label="Close detail panel">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <line x1="2" y1="2" x2="14" y2="14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="14" y1="2" x2="2" y2="14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <div className="detail-actions-top">
          <button
            aria-pressed={inConstellation}
            className={`btn-ghost ${inConstellation ? 'active' : ''}`}
            onClick={() => onConstellationToggle(concept.name)}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <polygon
                points="8,1.5 9.8,6 14.5,6 10.8,8.9 12.2,13.5 8,10.5 3.8,13.5 5.2,8.9 1.5,6 6.2,6"
                stroke="currentColor"
                strokeWidth="1.2"
                fill={inConstellation ? 'currentColor' : 'none'}
              />
            </svg>
            {inConstellation ? 'Saved' : 'Save'}
          </button>

          <button
            className="btn-ghost"
            onClick={() => onTraverse(concept)}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="3" fill="currentColor" />
              <circle cx="2" cy="2" r="1.5" stroke="currentColor" strokeWidth="1.1" />
              <circle cx="14" cy="2" r="1.5" stroke="currentColor" strokeWidth="1.1" />
              <circle cx="2" cy="14" r="1.5" stroke="currentColor" strokeWidth="1.1" />
              <circle cx="14" cy="14" r="1.5" stroke="currentColor" strokeWidth="1.1" />
              <line x1="8" y1="5" x2="3.5" y2="3" stroke="currentColor" strokeWidth="1" />
              <line x1="8" y1="5" x2="12.5" y2="3" stroke="currentColor" strokeWidth="1" />
              <line x1="8" y1="11" x2="3.5" y2="13" stroke="currentColor" strokeWidth="1" />
              <line x1="8" y1="11" x2="12.5" y2="13" stroke="currentColor" strokeWidth="1" />
            </svg>
            Traverse
          </button>
        </div>
      </div>

      <div className="detail-body">
        {path && (
          <div className="path-context">
            <button className="path-back" onClick={onPathOpen}>{path.title}</button>
            <span>{stepIndex >= 0 ? `${stepIndex + 1} of ${path.steps.length}` : 'A detour from the path'}</span>
            {stepIndex >= 0 && <p>{path.steps[stepIndex][1]}</p>}
          </div>
        )}
        <div className="detail-meta">
          <span className="detail-category-badge">
            <span className="chip-dot" />
            {concept.category}
          </span>
          <span className="detail-era">{concept.era}</span>
          <DiffDots level={concept.difficulty} />
        </div>

        <h2 className="detail-name" tabIndex={-1} data-autofocus={path ? '' : undefined}>{concept.name}</h2>
        <p className="detail-thinker">{concept.thinker}</p>

        <p className="detail-description">{concept.description}</p>

        {concept.thinkerBio && (
          <div className="detail-bio">
            <h3>About the Thinker</h3>
            <p>{concept.thinkerBio}</p>
          </div>
        )}

        {concept.quote && (concept.quoteBy ? (
          <blockquote className="detail-quote">
            <p>{concept.quote}</p>
            <cite>— {concept.quoteBy}</cite>
          </blockquote>
        ) : (
          <div className="detail-bio">
            <h3>In a sentence</h3>
            <p>{concept.quote}</p>
          </div>
        ))}

        {concept.related?.length > 0 && (
          <div className="detail-related">
            <h3>Related Concepts</h3>
            <ul className="related-list">
              {concept.related.map(r => (
                <li key={r.name} className="related-item">
                  <button
                    className={`related-link ${REL_COLORS[r.type] || ''}`}
                    onClick={() => onRelatedClick(r.name)}
                  >
                    {r.name}
                  </button>
                  <span className="related-type">{r.type}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {concept.books?.length > 0 && (
          <div className="detail-books">
            <h3>Further Reading</h3>
            <ul className="books-list">
              {concept.books.map(b => (
                <li key={b.title}>
                  <a href={b.url} target="_blank" rel="noopener noreferrer" className="book-link">
                    <span className="book-title">{b.title}</span>
                    <span className="book-author">by {b.author}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {concept.tags?.length > 0 && (
          <div className="detail-tags">
            {concept.tags.map(t => (
              <span key={t} className="tag">#{t}</span>
            ))}
          </div>
        )}
      </div>

      {path && (
        <nav className="path-nav" aria-label={path.title}>
          {previous && <button className="btn-ghost" onClick={() => onPathStep(previous)} aria-label={`Previous: ${previous}`}>Previous</button>}
          <button className="btn-primary" onClick={() => (next ? onPathStep(next) : onPathOpen())}>
            {next ? <>Next: {next}</> : stepIndex >= 0 ? 'Finish the path' : 'Back to the path'}
          </button>
        </nav>
      )}

      <div className="detail-copy">
        <span className="copy-label" role="status">{copyError ? 'Clipboard unavailable' : 'Copy as'}</span>
        <button className={`copy-btn ${copied === 'plain' ? 'copied' : ''}`} onClick={() => copy('plain')}>
          {copied === 'plain' ? 'Copied!' : 'Plain text'}
        </button>
        <button className={`copy-btn ${copied === 'markdown' ? 'copied' : ''}`} onClick={() => copy('markdown')}>
          {copied === 'markdown' ? 'Copied!' : 'Markdown'}
        </button>
        <button className={`copy-btn ${copied === 'obsidian' ? 'copied' : ''}`} onClick={() => copy('obsidian')}>
          {copied === 'obsidian' ? 'Copied!' : 'Obsidian'}
        </button>
      </div>
    </div>
  )
}
