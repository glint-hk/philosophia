import { useState, useEffect, useMemo } from 'react'
import { buildFuse } from '../utils/search'

const ERAS = ['Ancient', 'Medieval', 'Modern', 'Contemporary']

export function useConcepts() {
  const [concepts, setConcepts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}concepts.json`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then(data => {
        // Only surface concepts with all required base fields populated
        const complete = data.filter(c => c.name && c.thinker && c.category && c.era && c.description)
        setConcepts(complete)
        setLoading(false)
      })
      .catch(err => {
        console.error('Could not load concepts:', err)
        setError('Please check your connection and try again.')
        setLoading(false)
      })
  }, [])

  const fuse = useMemo(() => concepts.length ? buildFuse(concepts) : null, [concepts])

  const categories = useMemo(
    () => [...new Set(concepts.map(c => c.category).filter(Boolean))].sort(),
    [concepts]
  )

  const eras = useMemo(
    () => [...new Set(concepts.map(c => c.era))].sort((a, b) => ERAS.indexOf(a) - ERAS.indexOf(b)),
    [concepts]
  )

  return { concepts, loading, error, fuse, categories, eras }
}
