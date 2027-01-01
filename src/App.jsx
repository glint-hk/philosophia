import { useState, useEffect, useCallback, useDeferredValue, useMemo, useRef, lazy, Suspense } from 'react'
import { useDarkMode } from './hooks/useDarkMode'
import { useConstellation } from './hooks/useConstellation'
import { useConcepts } from './hooks/useConcepts'
import { search } from './utils/search'
import { Header } from './components/Header'
import { FilterBar } from './components/FilterBar'
import { ConceptGrid } from './components/ConceptGrid'
import { DetailPanel } from './components/DetailPanel'
import { Hero } from './components/Hero'
import { Discovery } from './components/Discovery'
import { Quiz } from './components/Quiz'
import { PathList } from './components/PathList'
import { PathPanel } from './components/PathPanel'
import { pathBySlug } from './data/paths'
import { usePathProgress } from './hooks/usePathProgress'

const TraverseMode = lazy(() =>
  import('./components/TraverseMode').then(module => ({ default: module.TraverseMode }))
)
const ConstellationPanel = lazy(() =>
  import('./components/ConstellationPanel').then(module => ({ default: module.ConstellationPanel }))
)

const EMPTY_FILTERS = { categories: [], eras: [], difficulties: [] }

function parseUrl() {
  const params = new URLSearchParams(window.location.search)
  const mode = params.get('mode') === 'traverse' ? 'traverse' : 'grid'
  return {
    mode,
    path: mode === 'grid' ? pathBySlug(params.get('path')) : null,
    concept: params.get('concept') || null,
    q: params.get('q') || '',
  }
}

/** Opening an idea or the map adds a step to the browser history, so Back returns; typing a search does not. */
function syncUrl(state, addStep) {
  const params = new URLSearchParams()
  if (state.mode && state.mode !== 'grid') params.set('mode', state.mode)
  if (state.path) params.set('path', state.path.slug)
  if (state.concept) params.set('concept', state.concept)
  if (state.q) params.set('q', state.q)
  const url = new URL(window.location.href)
  url.search = params.toString()
  url.hash = ''
  if (url.href !== window.location.href) window.history[addStep ? 'pushState' : 'replaceState'](null, '', url)
}

const DEFAULT_TITLE = 'Philosophia — Explore Philosophical Concepts'
const DEFAULT_DESCRIPTION =
  'A graph-native explorer for 400 philosophical concepts across 15 traditions. Navigate ideas, discover connections, and build your own constellation of thought.'

function setMetaDescription(text) {
  document.querySelector('meta[name="description"]')?.setAttribute('content', text)
}

export default function App() {
  const { dark, toggle: toggleDark } = useDarkMode()
  const { constellation, toggle: constellationToggle } = useConstellation()
  const { concepts, loading, error, fuse, categories, eras } = useConcepts()

  const [initial] = useState(parseUrl)
  const [mode, setMode] = useState(initial.mode)
  const [searchQuery, setSearchQuery] = useState(initial.q)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [selectedConcept, setSelectedConcept] = useState(null)
  const [traverseConcept, setTraverseConcept] = useState(null)
  const [constellationOpen, setConstellationOpen] = useState(false)
  const [activePath, setActivePath] = useState(initial.path) // its steps show until one is opened
  const { progress, visit } = usePathProgress()
  const lastFocusedRef = useRef(null)
  const opening = useRef(false)
  const shown = useRef(`${initial.mode}:null:${initial.path?.slug}`) // the view the address bar describes
  const panelOpen = Boolean(selectedConcept || constellationOpen || activePath)

  // Fixed-body locking also prevents background scrolling in iOS Safari.
  useEffect(() => {
    if (!panelOpen) return
    const scrollY = window.scrollY
    const body = document.body
    const previous = { position: body.style.position, top: body.style.top, width: body.style.width }
    Object.assign(body.style, { position: 'fixed', top: `-${scrollY}px`, width: '100%' })
    return () => {
      Object.assign(body.style, previous)
      window.scrollTo({ top: scrollY, behavior: 'instant' })
    }
  }, [panelOpen])

  // Restores focus to whatever triggered a panel/mode — falling back to the
  // header's mode toggle if that element no longer exists in the DOM (e.g.
  // Traverse Mode fully unmounts Grid Mode, so the concept card that opened
  // it is gone by the time we come back and a stale ref would silently drop
  // focus to <body>).
  const restoreFocus = useCallback(() => {
    requestAnimationFrame(() => {
      const el = lastFocusedRef.current
      if (el && document.body.contains(el)) el.focus()
      else (document.querySelector('.map-center') || document.querySelector('.mode-toggle'))?.focus()
    })
  }, [])

  const conceptMap = useMemo(
    // No prototype: a link to ?concept=constructor must find nothing
    () => Object.assign(Object.create(null), Object.fromEntries(concepts.map(c => [c.name, c]))),
    [concepts]
  )

  useEffect(() => {
    if (!concepts.length || !initial.concept) return
    const found = conceptMap[initial.concept]
    if (!found) return
    opening.current = true
    shown.current = `${initial.mode}:${found.name}:${initial.path?.slug}`
    if (initial.mode === 'traverse') setTraverseConcept(found)
    else setSelectedConcept(found)
  }, [concepts, conceptMap, initial])

  useEffect(() => {
    // Keep the address as it was opened until its concept is on screen
    if (!concepts.length) return
    if (opening.current) {
      opening.current = false
      return
    }
    const concept = selectedConcept?.name || traverseConcept?.name || null
    const now = `${mode}:${concept}:${activePath?.slug}`
    syncUrl({ mode, concept, path: activePath, q: searchQuery }, now !== shown.current)
    shown.current = now
  }, [concepts, mode, selectedConcept, traverseConcept, activePath, searchQuery])

  useEffect(() => {
    if (activePath?.steps.some(([name]) => name === selectedConcept?.name)) visit(activePath.slug, selectedConcept.name)
  }, [activePath, selectedConcept, visit])

  useEffect(() => {
    function onPopState() {
      const next = parseUrl()
      const concept = (next.concept && conceptMap[next.concept]) || null
      shown.current = `${next.mode}:${concept?.name || null}:${next.path?.slug}`
      setMode(next.mode)
      setSearchQuery(next.q)
      setSelectedConcept(next.mode === 'grid' ? concept : null)
      setTraverseConcept(next.mode === 'traverse' ? concept : null)
      setActivePath(next.path)
      setConstellationOpen(false)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [conceptMap])

  useEffect(() => {
    const active = traverseConcept || selectedConcept
    document.title = active ? `${active.name} — Philosophia` : DEFAULT_TITLE
    setMetaDescription(active ? `${active.description?.slice(0, 155)}…` : DEFAULT_DESCRIPTION)
  }, [selectedConcept, traverseConcept])

  const toggleMode = useCallback(() => {
      if (mode === 'grid') {
        lastFocusedRef.current = document.activeElement
        setTraverseConcept(selectedConcept || conceptMap.Existentialism || concepts[0])
        setSelectedConcept(null)
        setActivePath(null)
        setMode('traverse')
        return
      }
      setTraverseConcept(null)
      restoreFocus()
      setMode('grid')
  }, [conceptMap, concepts, restoreFocus, selectedConcept, mode])

  useEffect(() => {
    function onKey(e) {
      if (e.target.closest('input, textarea, select, [contenteditable="true"]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'd' || e.key === 'D') toggleDark()
      if (e.key === 't' || e.key === 'T') toggleMode()
      if (e.key === 'c' || e.key === 'C') handleConstellationToggleOpen()
      if (e.key === 'Escape') {
        if (panelOpen) {
          setSelectedConcept(null)
          setActivePath(null)
          setConstellationOpen(false)
          restoreFocus()
        } else if (mode === 'traverse') {
          setMode('grid')
          setTraverseConcept(null)
          restoreFocus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleDark, toggleMode, panelOpen, mode, restoreFocus])

  const handleSelectConcept = useCallback((concept) => {
    if (!document.querySelector('[role="dialog"]')) lastFocusedRef.current = document.activeElement
    setSelectedConcept(concept)
    setActivePath(null)
    setConstellationOpen(false)
  }, [])

  function handlePathOpen(slug) {
    lastFocusedRef.current = document.activeElement
    setActivePath(pathBySlug(slug))
    setSelectedConcept(null)
    setConstellationOpen(false)
  }

  function handlePathClose() {
    setActivePath(null)
    restoreFocus()
  }

  function handleDetailClose() {
    setSelectedConcept(null)
    setActivePath(null)
    restoreFocus()
  }

  function handleTraverse(concept) {
    lastFocusedRef.current = document.activeElement
    setTraverseConcept(concept || concepts[0])
    setMode('traverse')
    setSelectedConcept(null)
    setActivePath(null)
  }

  function handleTraverseClose() {
    setMode('grid')
    setTraverseConcept(null)
    restoreFocus()
  }

  const handleTraverseCenter = useCallback((concept) => {
    setTraverseConcept(concept)
    setSelectedConcept(null)
  }, [])

  function handleRandomConcept() {
    if (!concepts.length) return
    const concept = concepts[Math.floor(Math.random() * concepts.length)]
    handleSelectConcept(concept)
  }

  function handleSearchFocus() {
    document.querySelector('.search-input')?.focus()
  }

  function handleRelatedClick(name) {
    const concept = conceptMap[name]
    if (concept) setSelectedConcept(concept)
  }

  function handleConstellationToggleOpen() {
    setConstellationOpen(o => {
      if (!o) lastFocusedRef.current = document.activeElement
      return !o
    })
    setSelectedConcept(null) // one panel at a time
    setActivePath(null)
  }

  function handleConstellationClose() {
    setConstellationOpen(false)
    restoreFocus()
  }

  function handleConstellationSelect(concept) {
    setConstellationOpen(false)
    if (concept) setSelectedConcept(concept)
  }

  // Typing stays smooth while the results catch up
  const query = useDeferredValue(searchQuery.trim())
  const visible = useMemo(() => {
    const found = query && fuse ? search(fuse, query) : concepts
    const fits = (chosen, value) => !chosen.length || chosen.includes(value)
    return found.filter(c => fits(filters.categories, c.category) && fits(filters.eras, c.era) && fits(filters.difficulties, c.difficulty))
  }, [concepts, fuse, query, filters])

  const constellationCount = Object.keys(constellation).filter(name => conceptMap[name]).length

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-mark" aria-hidden="true" />
        <p role="status">Loading Philosophia…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-screen">
        <h1>The atlas did not load</h1>
        <p role="alert">{error}</p>
        <button className="hero-primary" onClick={() => window.location.reload()}>Try again</button>
      </div>
    )
  }

  if (mode === 'traverse') {
    const center = traverseConcept || concepts[0]
    return (
      <div className="app" data-mode="traverse">
        <Suspense fallback={<div className="mode-loading">Mapping the constellation…</div>}>
          <TraverseMode
            concepts={concepts}
            centerConcept={center}
            onCenterChange={handleTraverseCenter}
            onSelect={handleSelectConcept}
            onClose={handleTraverseClose}
            dark={dark}
          />
        </Suspense>

        {panelOpen && (
          <div
            className="scrim"
            aria-hidden="true"
            onClick={() => {
              setSelectedConcept(null)
              setConstellationOpen(false)
              restoreFocus()
            }}
          />
        )}
        {selectedConcept && (
          <DetailPanel
            key={selectedConcept.name}
            concept={selectedConcept}
            onClose={handleDetailClose}
            onTraverse={handleTraverseCenter}
            onRelatedClick={handleRelatedClick}
            inConstellation={Boolean(constellation[selectedConcept.name])}
            onConstellationToggle={constellationToggle}
          />
        )}
        {constellationOpen && (
          <Suspense fallback={null}>
            <ConstellationPanel
              constellation={constellation}
              concepts={concepts}
              onClose={handleConstellationClose}
              onSelect={handleConstellationSelect}
              onRemove={constellationToggle}
            />
          </Suspense>
        )}
      </div>
    )
  }


  return (
    <div className="app" data-mode="grid">
      <a href="#main-content" className="skip-link">Skip to content</a>

      <Header
        mode={mode}
        onModeToggle={toggleMode}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        dark={dark}
        onDarkToggle={toggleDark}
        onConstellationOpen={handleConstellationToggleOpen}
        constellationOpen={constellationOpen}
        constellationCount={constellationCount}
      />

      <main>
      {!searchQuery && <Hero
        onExplore={handleSearchFocus}
        onTraverse={() => handleTraverse(conceptMap.Existentialism || concepts[0])}
        onRandom={handleRandomConcept}
        concepts={concepts}
        traditions={categories.length}
      />}

      {!searchQuery && (
        <Discovery concepts={concepts} onSelect={handleSelectConcept} onTraverse={handleTraverse} />
      )}

      {!searchQuery && <PathList progress={progress} onOpen={handlePathOpen} />}

      {!searchQuery && <Quiz concepts={concepts} onSelect={handleSelectConcept} />}

      <div className="atlas-heading"><div><p className="section-kicker">The collection</p><h2>Find your next idea.</h2></div><p>Search, filter, or follow a connection.</p></div>

      <FilterBar
        categories={categories}
        eras={eras}
        filters={filters}
        onFilter={setFilters}
        resultCount={visible.length}
        total={concepts.length}
      />

      <div id="main-content" tabIndex={-1} className={`main-content ${panelOpen ? 'panel-open' : ''}`}>
        <ConceptGrid
          key={JSON.stringify([query, filters])}
          visible={visible}
          onClear={() => { setSearchQuery(''); setFilters(EMPTY_FILTERS) }}
          onSelect={handleSelectConcept}
          onTraverse={handleTraverse}
          constellation={constellation}
          onConstellationToggle={constellationToggle}
        />
      </div>
      </main>

      {panelOpen && (
        <div
          className="scrim"
          aria-hidden="true"
          onClick={() => {
            setSelectedConcept(null)
            setActivePath(null)
            setConstellationOpen(false)
            restoreFocus()
          }}
        />
      )}

      {selectedConcept && (
        <DetailPanel
          key={selectedConcept.name}
          concept={selectedConcept}
          onClose={handleDetailClose}
          onTraverse={handleTraverse}
          onRelatedClick={handleRelatedClick}
          inConstellation={Boolean(constellation[selectedConcept.name])}
          onConstellationToggle={constellationToggle}
          path={activePath}
          onPathStep={handleRelatedClick}
          onPathOpen={() => setSelectedConcept(null)}
        />
      )}

      {activePath && !selectedConcept && (
        <PathPanel path={activePath} progress={progress} onClose={handlePathClose} onStep={handleRelatedClick} />
      )}

      {constellationOpen && (
        <Suspense fallback={null}>
          <ConstellationPanel
            constellation={constellation}
            concepts={concepts}
            onClose={handleConstellationClose}
            onSelect={handleConstellationSelect}
            onRemove={constellationToggle}
          />
        </Suspense>
      )}
    </div>
  )
}
