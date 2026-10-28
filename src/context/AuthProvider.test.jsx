import { act, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import * as authApi from '../api/auth.js'
import { setUnauthorizedHandler } from '../api/http.js'
import AuthProvider from './AuthProvider.jsx'
import { useAuth } from './AuthContext.js'

vi.mock('../api/auth.js', () => ({
  fetchCsrfToken: vi.fn(),
  fetchCurrentUser: vi.fn(),
  logIn: vi.fn(),
  signUp: vi.fn(),
  logOut: vi.fn(),
}))
vi.mock('../api/http.js', () => ({ setUnauthorizedHandler: vi.fn() }))

const maryam = { id: 1, username: 'maryam', displayName: 'Maryam', role: 'Researcher', permissions: {} }
const notLoggedIn = Object.assign(new Error('401'), { isAxiosError: true, response: { status: 401 } })

// Shows the provider's state, and gives the test a handle on its actions.
const handle = { current: null }
function Probe() {
  const value = useAuth()
  useEffect(() => {
    handle.current = value
  })
  return <p>{value.status === 'signedIn' ? `${value.status}:${value.user.username}` : value.status}</p>
}

function renderProvider() {
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  )
}

const auth = {
  login: (...args) => handle.current.login(...args),
  logout: () => handle.current.logout(),
  retry: () => handle.current.retry(),
}

describe('AuthProvider', () => {
  beforeEach(() => {
    authApi.fetchCsrfToken.mockResolvedValue({})
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  it('starts signed in when the backend has a session', async () => {
    authApi.fetchCurrentUser.mockResolvedValue(maryam)
    renderProvider()

    expect(screen.getByText('loading')).toBeInTheDocument()
    expect(await screen.findByText('signedIn:maryam')).toBeInTheDocument()
    expect(authApi.fetchCsrfToken).toHaveBeenCalled()
  })

  it('treats a 401 from /me as signed out, not as an error', async () => {
    authApi.fetchCurrentUser.mockRejectedValue(notLoggedIn)
    renderProvider()

    expect(await screen.findByText('signedOut')).toBeInTheDocument()
  })

  it('shows an error when the backend cannot be reached, and recovers on retry', async () => {
    authApi.fetchCsrfToken.mockRejectedValue(new Error('Network Error'))
    renderProvider()
    expect(await screen.findByText('error')).toBeInTheDocument()

    authApi.fetchCsrfToken.mockResolvedValue({})
    authApi.fetchCurrentUser.mockResolvedValue(maryam)
    act(() => auth.retry())

    expect(await screen.findByText('signedIn:maryam')).toBeInTheDocument()
  })

  it('logs in and out', async () => {
    authApi.fetchCurrentUser.mockRejectedValue(notLoggedIn)
    authApi.logIn.mockResolvedValue(maryam)
    authApi.logOut.mockResolvedValue({})
    renderProvider()
    await screen.findByText('signedOut')

    await act(() => auth.login('maryam', 'secret'))
    expect(authApi.logIn).toHaveBeenCalledWith('maryam', 'secret')
    expect(screen.getByText('signedIn:maryam')).toBeInTheDocument()

    await act(() => auth.logout())
    expect(screen.getByText('signedOut')).toBeInTheDocument()
  })

  it('lets a failed login throw, so the form can show why', async () => {
    authApi.fetchCurrentUser.mockRejectedValue(notLoggedIn)
    authApi.logIn.mockRejectedValue(new Error('wrong password'))
    renderProvider()
    await screen.findByText('signedOut')

    await expect(auth.login('maryam', 'nope')).rejects.toThrow('wrong password')
    expect(screen.getByText('signedOut')).toBeInTheDocument()
  })

  it('goes back to the login page when a later request gets a 401', async () => {
    authApi.fetchCurrentUser.mockResolvedValue(maryam)
    renderProvider()
    await screen.findByText('signedIn:maryam')

    const onUnauthorized = setUnauthorizedHandler.mock.calls[0][0]
    act(() => onUnauthorized())

    await waitFor(() => expect(screen.getByText('signedOut')).toBeInTheDocument())
  })
})
