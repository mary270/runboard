// Concept: Context API. The theme is needed by components far apart in the tree (the
// header toggle today, any themed component later), so it is provided once at the top
// instead of being passed down through every level as props.
// Context suits small, rarely-changing app settings like this. The runs, which change
// often and are read in many places, live in the Zustand store instead.
import { createContext, useContext } from 'react'

export const THEME_STORAGE_KEY = 'runboard-theme'
export const THEME_OPTIONS = ['system', 'light', 'dark']

export const ThemeContext = createContext(null)

export function useTheme() {
  const value = useContext(ThemeContext)
  if (value === null) {
    throw new Error('useTheme must be used inside a ThemeProvider')
  }
  return value
}
