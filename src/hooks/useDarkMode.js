import { useState, useEffect, useCallback } from 'react'

const KEY = 'philosophia-dark'
const system = window.matchMedia('(prefers-color-scheme: dark)')

function stored() {
  try {
    const value = localStorage.getItem(KEY)
    return value === null ? null : value === 'true'
  } catch {
    return null // storage is unavailable: follow the system
  }
}

/** Follows the system until the reader chooses; only a choice is remembered. */
export function useDarkMode() {
  const [choice, setChoice] = useState(stored)
  const [systemDark, setSystemDark] = useState(system.matches)
  const dark = choice ?? systemDark

  useEffect(() => {
    const onChange = e => setSystemDark(e.matches)
    system.addEventListener('change', onChange)
    return () => system.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [dark])

  const toggle = useCallback(() => {
    setChoice(!dark)
    try {
      localStorage.setItem(KEY, String(!dark))
    } catch {
      // The choice still applies for this visit.
    }
  }, [dark])

  return { dark, toggle }
}
