export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-4">
          <span aria-hidden="true" className="text-xl">📈</span>
          <h1 className="text-lg font-semibold">RunBoard</h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <h2 className="text-2xl font-semibold">Track and compare your ML training runs</h2>
        <p className="mt-2 max-w-prose text-slate-600 dark:text-slate-400">
          Log each run's model, hyperparameters, and results, then find your best run and see
          what changed between experiments.
        </p>
      </main>

      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Your runs are saved in this browser only.
      </footer>
    </div>
  )
}
