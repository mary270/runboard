import { useEffect, useMemo } from 'react'
import useAppData from './hooks/useAppData.js'
import useRunsStore from './store/useRunsStore.js'
import LoadingState from './components/LoadingState.jsx'
import ErrorState from './components/ErrorState.jsx'
import RunsDashboard from './components/RunsDashboard.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import LoginPage from './components/LoginPage.jsx'
import UserMenu from './components/UserMenu.jsx'
import { useAuth } from './context/AuthContext.js'

export default function App() {
  const auth = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 sm:py-4">
          <span aria-hidden="true" className="text-xl">📈</span>
          <h1 className="text-lg font-semibold">RunBoard</h1>
          <div className="ml-auto flex items-center gap-2">
            {auth.status === 'signedIn' && <UserMenu />}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        {auth.status === 'loading' && <LoadingState message="Checking your login…" />}
        {auth.status === 'error' && (
          <ErrorState title="Can't reach RunBoard" message={auth.errorMessage} onRetry={auth.retry} />
        )}
        {auth.status === 'signedOut' && <LoginPage />}
        {auth.status === 'signedIn' && <Dashboard />}
      </main>

      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Your runs are saved in RunBoard, on the Django backend.
      </footer>
    </div>
  )
}

// What a signed-in user sees: their runs, models, and projects from the backend.
function Dashboard() {
  const { user } = useAuth()
  const { status, data, retry } = useAppData()
  const setRuns = useRunsStore((state) => state.setRuns)

  // The loaded runs go into the store, where adding and deleting keep them up to date.
  useEffect(() => {
    if (status === 'success') setRuns(data.runs)
  }, [status, data, setRuns])

  // A run can only be added to one of your own projects.
  const ownProjects = useMemo(
    () => (data ? data.projects.filter((project) => project.owner === user.username) : []),
    [data, user.username],
  )

  return (
    <>
      <h2 className="text-xl font-semibold sm:text-2xl">Track and compare your ML training runs</h2>
      <p className="mt-2 max-w-prose text-slate-600 dark:text-slate-400">
        Log each run's model, hyperparameters, and results, then find your best run and see
        what changed between experiments.
      </p>

      {status === 'loading' && <LoadingState message="Loading your runs…" />}
      {status === 'error' && <ErrorState title="Couldn't load your runs" onRetry={retry} />}
      {status === 'success' && <RunsDashboard models={data.models} projects={ownProjects} />}
    </>
  )
}
