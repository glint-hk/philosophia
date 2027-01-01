import { PATHS } from '../data/paths'
import { pathStatus } from '../hooks/usePathProgress'

export function PathList({ progress, onOpen }) {
  return (
    <section className="paths" aria-labelledby="paths-title">
      <div className="discovery-heading">
        <p className="section-kicker">Guided paths</p>
        <h2 id="paths-title">Seven ideas at a time.</h2>
        <p>New to philosophy? Follow one question from start to finish, about ten minutes each.</p>
      </div>
      <ul className="path-grid">
        {PATHS.map(path => {
          const { done } = pathStatus(path, progress)
          const total = path.steps.length
          return (
            <li key={path.slug}>
              <button className="path-card" onClick={() => onOpen(path.slug)}>
                <span className="path-title">{path.title}</span>
                <span className="path-note">{path.note}</span>
                <span className="path-track" aria-hidden="true">
                  {path.steps.map(([name], i) => <span key={name} className={i < done ? 'done' : ''} />)}
                </span>
                <span className="path-state">{done === 0 ? 'Start the path' : done === total ? 'Finished. Read it again' : `${done} of ${total} read. Continue`}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
