// Concept: controlled form that talks to the backend. The fields are state, the submit
// calls the AuthProvider (which calls Django), and the backend's own messages (wrong
// password, a taken username, a weak password) are shown next to the field they belong to.
import { useState } from 'react'
import FormField from './FormField.jsx'
import { useAuth } from '../context/AuthContext.js'
import { apiErrors } from '../api/errors.js'
import { inputClass, primaryButtonClass } from '../utils/formStyles.js'

const EMPTY = { username: '', password: '', password1: '', password2: '' }

export default function LoginPage() {
  const { login, signup } = useAuth()
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const isLogin = mode === 'login'

  function switchMode() {
    setMode(isLogin ? 'signup' : 'login')
    setErrors({})
  }

  function fieldProps(name) {
    return {
      id: `auth-${name}`,
      name,
      value: values[name],
      onChange: (event) => {
        setValues((current) => ({ ...current, [name]: event.target.value }))
        setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
      },
      'aria-invalid': errors[name] ? 'true' : undefined,
      'aria-describedby': errors[name] ? `auth-${name}-error` : undefined,
      className: inputClass,
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    try {
      if (isLogin) await login(values.username, values.password)
      else await signup(values.username, values.password1, values.password2)
      // Signed in: the AuthProvider now shows the dashboard instead of this page.
    } catch (error) {
      setErrors(apiErrors(error))
      setSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="auth-heading" className="mx-auto mt-6 max-w-sm">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 id="auth-heading" className="mb-4 text-lg font-semibold">
          {isLogin ? 'Log in to RunBoard' : 'Create an account'}
        </h2>

        {errors.form && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {errors.form}
          </p>
        )}

        <div className="flex flex-col gap-4">
          <FormField id="auth-username" label="Username" error={errors.username}>
            <input type="text" autoComplete="username" {...fieldProps('username')} />
          </FormField>

          {isLogin ? (
            <FormField id="auth-password" label="Password" error={errors.password}>
              <input type="password" autoComplete="current-password" {...fieldProps('password')} />
            </FormField>
          ) : (
            <>
              <FormField id="auth-password1" label="Password" error={errors.password1}>
                <input type="password" autoComplete="new-password" {...fieldProps('password1')} />
              </FormField>
              <FormField id="auth-password2" label="Repeat the password" error={errors.password2}>
                <input type="password" autoComplete="new-password" {...fieldProps('password2')} />
              </FormField>
            </>
          )}
        </div>

        <button type="submit" disabled={submitting} className={`${primaryButtonClass} mt-6 w-full`}>
          {submitting ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}
        </button>

        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
          {isLogin ? 'No account yet?' : 'Already have an account?'}{' '}
          <button type="button" onClick={switchMode} className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </form>
    </section>
  )
}
