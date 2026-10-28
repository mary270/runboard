// The signed-in user in the header: their name, their role, and a Log out button.
import { useState } from 'react'
import { useAuth } from '../context/AuthContext.js'

export default function UserMenu() {
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
    } catch {
      setLoggingOut(false) // still logged in: the button can be tried again
    }
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="hidden sm:inline">{user.displayName}</span>
      {user.role && (
        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          {user.role}
        </span>
      )}
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="rounded-lg px-2 py-1 font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        Log out
      </button>
    </div>
  )
}
