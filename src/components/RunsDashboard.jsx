// Reads the runs from the Zustand store and passes them down as props to stateless
// components. The table's view options (search, model filter, sort) are managed by a
// reducer, and useMemo recomputes the visible rows only when the runs or view change.
import { lazy, Suspense, useCallback, useMemo, useReducer, useState } from 'react'
import useRunsStore from '../store/useRunsStore.js'
import findBestRun from '../utils/findBestRun.js'
import { applyView, initialViewState, isFiltered, viewReducer } from '../utils/runsView.js'
import StatCard from './StatCard.jsx'
import RunsTable from './RunsTable.jsx'
import RunsToolbar from './RunsToolbar.jsx'
import AddRunForm from './AddRunForm.jsx'
import EmptyState from './EmptyState.jsx'
import ComparePanel from './ComparePanel.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import ErrorState from './ErrorState.jsx'
import LoadingState from './LoadingState.jsx'
import DataActions from './DataActions.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'

// Concept: code splitting. The charts are a separate chunk, downloaded on first use.
const ChartsView = lazy(() => import('./ChartsView.jsx'))

const DISPLAYS = [
  { id: 'table', label: 'Table' },
  { id: 'charts', label: 'Charts' },
]

export default function RunsDashboard({ models = [] }) {
  const runs = useRunsStore((state) => state.runs)
  const addRun = useRunsStore((state) => state.addRun)
  const importRuns = useRunsStore((state) => state.importRuns)
  const deleteRun = useRunsStore((state) => state.deleteRun)
  const clearRuns = useRunsStore((state) => state.clearRuns)
  const [isAdding, setIsAdding] = useState(false)
  const [view, dispatch] = useReducer(viewReducer, initialViewState)
  const [selectedIds, setSelectedIds] = useState([])
  const [isComparing, setIsComparing] = useState(false)
  const [display, setDisplay] = useState('table')
  // What the confirm dialog is asking about: one run, every run, or nothing (closed).
  const [pendingDelete, setPendingDelete] = useState(null)

  const bestRun = useMemo(() => findBestRun(runs), [runs])
  const visibleRuns = useMemo(() => applyView(runs, view), [runs, view])
  // Keep the order in which runs were selected; skip ids whose run no longer exists.
  const selectedRuns = useMemo(
    () => selectedIds.map((id) => runs.find((run) => run.id === id)).filter(Boolean),
    [selectedIds, runs],
  )

  const handleToggleSelect = useCallback(
    (id) => setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])),
    [],
  )

  function clearSelection() {
    setSelectedIds([])
    setIsComparing(false)
  }

  // useCallback keeps these handlers the same between renders, so the memoized children
  // that receive them do not re-render just because the dashboard did.
  const handleSort = useCallback((key) => dispatch({ type: 'sort', key }), [])
  const handleSearch = useCallback((query) => dispatch({ type: 'search', query }), [])
  const handleFilterModel = useCallback((modelId) => dispatch({ type: 'filterModel', modelId }), [])
  const handleReset = useCallback(() => dispatch({ type: 'reset' }), [])

  const handleRequestDelete = useCallback((run) => setPendingDelete({ type: 'one', run }), [])
  const handleCancelDelete = useCallback(() => setPendingDelete(null), [])

  function handleConfirmDelete() {
    if (pendingDelete?.type === 'one') {
      deleteRun(pendingDelete.run.id)
      setSelectedIds((ids) => ids.filter((id) => id !== pendingDelete.run.id))
    } else {
      clearRuns()
      clearSelection()
    }
    setPendingDelete(null)
  }

  function handleAdd(run) {
    addRun(run)
    setIsAdding(false)
  }

  const noMatches = runs.length > 0 && visibleRuns.length === 0 && isFiltered(view)

  return (
    <section aria-labelledby="runs-heading" className="mt-8 space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Total runs" value={runs.length} />
        <StatCard label="Best accuracy" value={bestRun ? `${bestRun.accuracy.toFixed(1)}%` : undefined} />
        <StatCard label="Best run" value={bestRun?.name} className="col-span-2 sm:col-span-1" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 id="runs-heading" className="font-semibold">
            Training runs
          </h3>
          <div role="group" aria-label="Display" className="flex rounded-lg border border-slate-300 p-0.5 text-sm dark:border-slate-700">
            {DISPLAYS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={display === option.id}
                onClick={() => setDisplay(option.id)}
                className="rounded-md px-3 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 aria-pressed:bg-indigo-600 aria-pressed:text-white"
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            + Add run
          </button>
        )}
      </div>

      <DataActions runs={runs} onImport={importRuns} onClearAll={() => setPendingDelete({ type: 'all' })} />

      {isAdding && <AddRunForm models={models} onSubmit={handleAdd} onCancel={() => setIsAdding(false)} />}

      {runs.length > 0 && (
        <RunsToolbar
          query={view.query}
          modelId={view.modelId}
          models={models}
          shownCount={visibleRuns.length}
          totalCount={runs.length}
          onSearch={handleSearch}
          onFilterModel={handleFilterModel}
          onReset={handleReset}
        />
      )}

      {/* Always rendered while there are runs, so ticking the first box does not push
          the table down under the user's cursor. */}
      {runs.length > 0 && display === 'table' && (
        <div className="flex min-h-12 flex-wrap items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm dark:bg-indigo-950/50">
          {selectedRuns.length === 0 ? (
            <span className="text-slate-600 dark:text-slate-400">Tick 2 or more runs to compare them side by side.</span>
          ) : (
            <>
              <span>{selectedRuns.length} selected</span>
              <button
                type="button"
                onClick={() => setIsComparing(true)}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Compare
              </button>
              <button
                type="button"
                onClick={clearSelection}
                className="rounded-lg px-3 py-1.5 text-indigo-700 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-900"
              >
                Clear selection
              </button>
            </>
          )}
        </div>
      )}

      {isComparing && display === 'table' && <ComparePanel runs={selectedRuns} models={models} onClose={() => setIsComparing(false)} />}

      {noMatches ? (
        <EmptyState title="No runs match" message="Try a different search or model.">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Clear filters
          </button>
        </EmptyState>
      ) : display === 'charts' ? (
        <ErrorBoundary fallback={<ErrorState title="Couldn't load charts" message="Reload the page to try again." />}>
          <Suspense fallback={<LoadingState message="Loading charts…" />}>
            <ChartsView runs={visibleRuns} bestRunId={bestRun?.id} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <RunsTable
          runs={visibleRuns}
          models={models}
          bestRunId={bestRun?.id}
          sortKey={view.sortKey}
          sortDirection={view.sortDirection}
          onSort={handleSort}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onDelete={handleRequestDelete}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete?.type === 'one' ? `Delete "${pendingDelete.run.name}"?` : 'Delete all runs?'}
        message={
          pendingDelete?.type === 'one'
            ? "This run will be removed from this browser. This can't be undone."
            : `All ${runs.length} runs will be removed from this browser. Export them first if you want a backup.`
        }
        confirmLabel={pendingDelete?.type === 'one' ? 'Delete run' : 'Delete all'}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </section>
  )
}
