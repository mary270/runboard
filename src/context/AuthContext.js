// Concept: Context API, like ThemeContext. Who is logged in is needed far apart in the
// tree (the header, the login page, and later the buttons each role may use), so it is
// provided once at the top.
import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (value === null) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return value
}
