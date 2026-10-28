import { fireEvent, render, screen } from '@testing-library/react'
import { AuthContext } from '../context/AuthContext.js'
import LoginPage from './LoginPage.jsx'

function renderPage({ login = vi.fn(), signup = vi.fn() } = {}) {
  render(
    <AuthContext.Provider value={{ login, signup }}>
      <LoginPage />
    </AuthContext.Provider>,
  )
  return { login, signup }
}

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const badRequest = (data) => Object.assign(new Error('400'), { response: { status: 400, data } })

describe('LoginPage', () => {
  it('logs in with the username and password', async () => {
    const { login } = renderPage({ login: vi.fn().mockResolvedValue() })
    type('Username', 'maryam')
    type('Password', 'a-strong-passphrase')
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(login).toHaveBeenCalledWith('maryam', 'a-strong-passphrase')
    expect(await screen.findByRole('button', { name: 'Please wait…' })).toBeDisabled()
  })

  it("shows the backend's message for a wrong password", async () => {
    renderPage({
      login: vi.fn().mockRejectedValue(badRequest({ non_field_errors: ['Please enter a correct username and password.'] })),
    })
    type('Username', 'maryam')
    type('Password', 'wrong')
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Please enter a correct username and password.')
    expect(screen.getByRole('button', { name: 'Log in' })).toBeEnabled()
  })

  it('switches to sign up and shows field errors next to their fields', async () => {
    const { signup } = renderPage({
      signup: vi.fn().mockRejectedValue(badRequest({ password2: ['The two password fields didn’t match.'] })),
    })
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
    expect(screen.getByRole('heading', { name: 'Create an account' })).toBeInTheDocument()

    type('Username', 'newuser')
    type('Password', 'one-password-here')
    type('Repeat the password', 'another-password')
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

    expect(signup).toHaveBeenCalledWith('newuser', 'one-password-here', 'another-password')
    expect(await screen.findByText('The two password fields didn’t match.')).toBeInTheDocument()
    expect(screen.getByLabelText('Repeat the password')).toHaveAttribute('aria-invalid', 'true')
  })

  it('clears a field error as soon as the user edits that field', async () => {
    renderPage({ login: vi.fn().mockRejectedValue(badRequest({ username: ['This field is required.'] })) })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByText('This field is required.')).toBeInTheDocument()

    type('Username', 'm')

    expect(screen.queryByText('This field is required.')).not.toBeInTheDocument()
  })
})
