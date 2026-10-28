// Reads the runs from the Zustand store and passes them down as props to stateless
// components. Adding and deleting go to the backend through the store's actions. The
// table's view options (search, model filter, sort) are managed by a reducer, and useMemo
// recomputes the visible rows only when the runs or view change.
// The buttons follow the user's role: a Reviewer sees everyone's runs but gets no Add,
// New project, or Delete buttons. The backend refuses those anyway; hiding them only
// avoids offering what would fail.
import { lazy, Suspense, useCallback, useMemo, useReducer, useState } from 'react'
import useRunsStore from '../store/useRunsStore.js'
import { useAuth } from '../context/AuthContext.js'
import { apiErrors } from '../api/errors.js'
import { runFormErrors } from '../api/runs.js'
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
import NewProjectForm from './NewProjectForm.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { primaryButtonClass, secondaryButtonClass } from '../utils/formStyles.js'

// Concept: code splitting. The charts are a separate chunk, downloaded on first use.
const ChartsView = lazy(() => import('./ChartsView.jsx'))

const DISPLAYS = [
  { id: 'table', label: 'Table' },
  { id: 'charts', label: 'Charts' },
]

export default function RunsDashboard({ models = [], datasets = [] }) {
  const { user } = useAuth()
  const { permissions } = user
  const runs = useRunsStore((state) => state.runs)
  const projects = useRunsStore((state) => state.projects)
  const addRun = useRunsStore((state) => state.addRun)
  const addProject = useRunsStore((state) => state.addProject)
  const importRuns = useRunsStore((state) => state.importRuns)
  const deleteRun = useRunsStore((state) => state.deleteRun)
  const deleteRuns = useRunsStore((state) => state.deleteRuns)
  // Which form is open: 'run', 'project', or null.
  const [openForm, setOpenForm] = useState(null)
  const [deleteError, setDeleteError] = useState(null)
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

  // Only the runs this user may delete (their own). The backend checks this too.
  const editableIds = useMemo(() => runs.filter((run) => run.canEdit).map((run) => run.id), [runs])
  // A run can only be added to one of your own projects.
  const ownProjects = useMemo(
    () => projects.filter((project) => project.owner === user.username),
    [projects, user.username],
  )

  async function handleConfirmDelete() {
    const request = pendingDelete
    setPendingDelete(null)
    setDeleteError(null)
    try {
      if (request?.type === 'one') {
        await deleteRun(request.run.id)
        setSelectedIds((ids) => ids.filter((id) => id !== request.run.id))
      } else {
        await deleteRuns(editableIds)
        clearSelection()
      }
    } catch (error) {
      setDeleteError(apiErrors(error).form)
    }
  }

  // AddRunForm waits for this. On a refusal it throws the errors, keyed by form field.
  async function handleAdd(run) {
    try {
      await addRun(run)
    } catch (error) {
      throw runFormErrors(error)
    }
    setOpenForm(null)
  }

  // NewProjectForm waits for this, and shows the error itself if it throws. After a new
  // project, the run form opens, since adding a run is usually why it was made.
  async function handleCreateProject(name, dataset) {
    await addProject(name, dataset)
    setOpenForm(permissions.addRun ? 'run' : null)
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
        {openForm === null && (
          <div className="flex gap-2">
            {permissions.addProject && (
              <button type="button" onClick={() => setOpenForm('project')} className={secondaryButtonClass}>
                + New project
              </button>
            )}
            {permissions.addRun && (
              <button type="button" onClick={() => setOpenForm('run')} className={primaryButtonClass}>
                + Add run
              </button>
            )}
          </div>
        )}
      </div>

      {!permissions.addRun && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          You're a {user.role ?? 'viewer'}: you can see {permissions.viewAllRuns ? "everyone's" : 'these'} runs, but not
          add, change, or delete them.
        </p>
      )}

      <DataActions
        runs={runs}
        models={models}
        projects={ownProjects}
        onImport={permissions.addRun ? importRuns : undefined}
        onClearAll={editableIds.length > 0 ? () => setPendingDelete({ type: 'all' }) : undefined}
      />

      {deleteError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {deleteError}
        </p>
      )}

      {openForm === 'project' && (
        <NewProjectForm datasets={datasets} onSubmit={handleCreateProject} onCancel={() => setOpenForm(null)} />
      )}

      {openForm === 'run' &&
        (ownProjects.length > 0 ? (
          <AddRunForm models={models} projects={ownProjects} onSubmit={handleAdd} onCancel={() => setOpenForm(null)} />
        ) : (
          <EmptyState
            title="No projects yet"
            message="A run belongs to a project. Make your first project, then add the run to it."
          >
            <button type="button" onClick={() => setOpenForm('project')} className={primaryButtonClass}>
              + New project
            </button>
          </EmptyState>
        ))}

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
          showOwner={permissions.viewAllRuns}
          bestRunId={bestRun?.id}
          sortKey={view.sortKey}
          sortDirection={view.sortDirection}
          onSort={handleSort}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onDelete={editableIds.length > 0 ? handleRequestDelete : undefined}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete?.type === 'one' ? `Delete "${pendingDelete.run.name}"?` : 'Delete all runs?'}
        message={
          pendingDelete?.type === 'one'
            ? "This run will be deleted from RunBoard. This can't be undone."
            : `All ${editableIds.length} of your runs will be deleted from RunBoard. Export them first if you want a backup.`
        }
        confirmLabel={pendingDelete?.type === 'one' ? 'Delete run' : 'Delete all'}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </section>
  )
}
