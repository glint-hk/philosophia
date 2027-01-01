import { useCallback, useState } from 'react'

const KEY = 'philosophia-paths'

function load() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY))
    if (!value || typeof value !== 'object') return {}
    return Object.fromEntries(Object.entries(value).filter(([, names]) => Array.isArray(names)))
  } catch {
    return {}
  }
}

/** Which ideas of each path have been opened: { slug: [concept names] } */
export function usePathProgress() {
  const [progress, setProgress] = useState(load)

  const visit = useCallback((slug, name) => {
    setProgress(prev => {
      if (prev[slug]?.includes(name)) return prev
      const next = { ...prev, [slug]: [...(prev[slug] || []), name] }
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        // Storage may be unavailable in private browsing or a restricted iframe.
      }
      return next
    })
  }, [])

  return { progress, visit }
}

/** How many of a path's steps have been read, and the first one that hasn't (or the first step). */
export function pathStatus(path, progress) {
  const read = new Set(progress[path.slug])
  const unread = path.steps.filter(([name]) => !read.has(name))
  return { read, done: path.steps.length - unread.length, next: (unread[0] || path.steps[0])[0] }
}
