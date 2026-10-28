// Concept: building lists with map and list item keys. Each row uses the run's stable id
// as its key, never the array index, so React keeps the right row when runs are added,
// removed, or reordered by sorting.
import { useMemo } from 'react'
import RunRow from './RunRow.jsx'
import EmptyState from './EmptyState.jsx'

const COLUMNS = [
  { key: 'name', label: 'Run', sortable: true },
  { key: 'modelId', label: 'Model' },
  { key: 'optimizer', label: 'Optimizer' },
  { key: 'learningRate', label: 'LR', sortable: true },
  { key: 'batchSize', label: 'Batch', sortable: true },
  { key: 'epochs', label: 'Epochs', sortable: true },
  { key: 'accuracy', label: 'Accuracy', sortable: true },
  { key: 'loss', label: 'Loss', sortable: true },
]

const ARIA_SORT = { asc: 'ascending', desc: 'descending' }

export default function RunsTable({
  runs = [],
  models = [],
  bestRunId = null,
  sortKey,
  sortDirection,
  onSort,
  selectedIds = [],
  onToggleSelect,
  onDelete,
  showOwner = false,
}) {
  const modelNames = useMemo(() => new Map(models.map((m) => [m.id, m.name])), [models])

  if (!runs?.length) {
    return <EmptyState title="No runs yet" message="Add a run, or import a JSON file you exported earlier." />
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <tr>
            {onToggleSelect && (
              <th scope="col" className="py-2 pl-3">
                <span className="sr-only">Compare</span>
              </th>
            )}
            {showOwner && (
              <th scope="col" className="px-3 py-2 font-medium">
                Owner
              </th>
            )}
            {COLUMNS.map((column) => {
              const isSorted = column.key === sortKey
              const canSort = column.sortable && onSort
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={isSorted && canSort ? ARIA_SORT[sortDirection] : undefined}
                  className="px-3 py-2 font-medium"
                >
                  {canSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(column.key)}
                      className={`inline-flex items-center gap-1 rounded hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:text-slate-100 ${isSorted ? 'text-slate-900 dark:text-slate-100' : ''}`}
                    >
                      {column.label}
                      <span aria-hidden="true" className={isSorted ? '' : 'opacity-30'}>
                        {isSorted && sortDirection === 'asc' ? '▲' : '▼'}
                      </span>
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              )
            })}
            {onDelete && (
              <th scope="col" className="px-3 py-2">
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {runs.map((run) => (
            <RunRow
              key={run.id}
              run={run}
              modelName={modelNames.get(run.modelId)}
              isBest={run.id === bestRunId}
              isSelected={selectedIds.includes(run.id)}
              onToggleSelect={onToggleSelect}
              onDelete={onDelete}
              showOwner={showOwner}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
