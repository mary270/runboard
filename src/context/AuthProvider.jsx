// Concept: a provider that loads data on start (useEffect) and offers actions to the tree.
//
// status is one of:
//   'loading'    asking the backend who is logged in
//   'signedOut'  nobody: show the login page
//   'signedIn'   user holds the name, role, and permissions from /api/v1/auth/me/
//   'error'      the backend can't be reached: show the message and a Retry button
import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { fetchCsrfToken, fetchCurrentUser, logIn, logOut, signUp } from '../api/auth.js'
import { setUnauthorizedHandler } from '../api/http.js'
import { NETWORK_ERROR } from '../api/errors.js'
import { AuthContext } from './AuthContext.js'

const SIGNED_OUT = { status: 'signedOut', user: null }

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', user: null })
  const [attempt, setAttempt] = useState(0)

  // On start (and on Retry): get the CSRF cookie, then ask who is logged in.
  // A 401 is not an error here; it only means nobody is.
  useEffect(() => {
    let active = true
    fetchCsrfToken()
      .then(fetchCurrentUser)
      .then((user) => active && setState({ status: 'signedIn', user }))
      .catch((error) => {
        if (!active) return
        if (axios.isAxiosError(error) && error.response?.status === 401) setState(SIGNED_OUT)
        else setState({ status: 'error', user: null })
      })
    return () => {
      active = false
    }
  }, [attempt])

  // Any later 401 (the session ended elsewhere) sends the user back to the login page.
  useEffect(() => {
    setUnauthorizedHandler(() => setState(SIGNED_OUT))
    return () => setUnauthorizedHandler(null)
  }, [])

  // The forms catch the errors these throw and show them next to the fields.
  const login = useCallback(async (username, password) => {
    const user = await logIn(username, password)
    setState({ status: 'signedIn', user })
  }, [])

  const signup = useCallback(async (username, password1, password2) => {
    const user = await signUp(username, password1, password2)
    setState({ status: 'signedIn', user })
  }, [])

  const logout = useCallback(async () => {
    await logOut()
    setState(SIGNED_OUT)
  }, [])

  const retry = useCallback(() => {
    setState({ status: 'loading', user: null })
    setAttempt((count) => count + 1)
  }, [])

  const value = useMemo(
    () => ({ ...state, errorMessage: NETWORK_ERROR, login, signup, logout, retry }),
    [state, login, signup, logout, retry],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
