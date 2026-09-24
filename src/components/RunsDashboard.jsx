// Reads the runs from the Zustand store and passes them down as props to stateless
// components. The table's view options (search, model filter, sort) are managed by a
// reducer, and useMemo recomputes the visible rows only when the runs or view change.
import { useCallback, useMemo, useReducer, useState } from 'react'
import useRunsStore from '../store/useRunsStore.js'
import findBestRun from '../utils/findBestRun.js'
import { applyView, initialViewState, isFiltered, viewReducer } from '../utils/runsView.js'
import StatCard from './StatCard.jsx'
import RunsTable from './RunsTable.jsx'
import RunsToolbar from './RunsToolbar.jsx'
import AddRunForm from './AddRunForm.jsx'
import EmptyState from './EmptyState.jsx'

export default function RunsDashboard({ models = [] }) {
  const runs = useRunsStore((state) => state.runs)
  const addRun = useRunsStore((state) => state.addRun)
  const [isAdding, setIsAdding] = useState(false)
  const [view, dispatch] = useReducer(viewReducer, initialViewState)

  const bestRun = useMemo(() => findBestRun(runs), [runs])
  const visibleRuns = useMemo(() => applyView(runs, view), [runs, view])

  // useCallback keeps these handlers the same between renders, so the memoized children
  // that receive them do not re-render just because the dashboard did.
  const handleSort = useCallback((key) => dispatch({ type: 'sort', key }), [])
  const handleSearch = useCallback((query) => dispatch({ type: 'search', query }), [])
  const handleFilterModel = useCallback((modelId) => dispatch({ type: 'filterModel', modelId }), [])
  const handleReset = useCallback(() => dispatch({ type: 'reset' }), [])

  function handleAdd(run) {
    addRun(run)
    setIsAdding(false)
  }

  const noMatches = runs.length > 0 && visibleRuns.length === 0 && isFiltered(view)

  return (
    <section aria-labelledby="runs-heading" className="mt-8 space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Total runs" value={runs.length} />
        <StatCard label="Best accuracy" value={bestRun ? `${bestRun.accuracy.toFixed(1)}%` : undefined} />
        <StatCard label="Best run" value={bestRun?.name} />
      </div>

      <div className="flex items-center justify-between">
        <h3 id="runs-heading" className="font-semibold">
          Training runs
        </h3>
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
      ) : (
        <RunsTable
          runs={visibleRuns}
          models={models}
          bestRunId={bestRun?.id}
          sortKey={view.sortKey}
          sortDirection={view.sortDirection}
          onSort={handleSort}
        />
      )}
    </section>
  )
}
