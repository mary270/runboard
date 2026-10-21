import { useEffect, useMemo, useState } from 'react'
import { THEME_OPTIONS, THEME_STORAGE_KEY, ThemeContext } from './ThemeContext.js'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function readStoredPreference() {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return THEME_OPTIONS.includes(stored) ? stored : 'system'
  } catch {
    return 'system'
  }
}

export default function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(readStoredPreference)
  const [systemIsDark, setSystemIsDark] = useState(() => window.matchMedia?.(DARK_QUERY).matches ?? false)

  // Follow the operating system setting live, so "System" updates without a reload.
  useEffect(() => {
    const media = window.matchMedia?.(DARK_QUERY)
    if (!media) return
    const handleChange = (event) => setSystemIsDark(event.matches)
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  const resolvedTheme = preference === 'system' ? (systemIsDark ? 'dark' : 'light') : preference

  // Sync the choice to the <html> element (Tailwind's dark: classes key off it) and save it.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.style.colorScheme = resolvedTheme
    try {
      localStorage.setItem(THEME_STORAGE_KEY, preference)
    } catch {
      // Storage can be blocked (private mode); the theme still works for this visit.
    }
  }, [preference, resolvedTheme])

  const value = useMemo(() => ({ preference, resolvedTheme, setPreference }), [preference, resolvedTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
