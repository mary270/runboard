// Concept: building lists with map and list item keys. Each row uses the run's stable id
// as its key, never the array index, so React keeps the right row when runs are added,
// removed, or reordered.
import { useMemo } from 'react'
import RunRow from './RunRow.jsx'
import EmptyState from './EmptyState.jsx'

const COLUMNS = ['Run', 'Model', 'Optimizer', 'LR', 'Batch', 'Epochs', 'Accuracy', 'Loss']

export default function RunsTable({ runs = [], models = [], bestRunId = null }) {
  const modelNames = useMemo(() => new Map(models.map((m) => [m.id, m.name])), [models])

  if (!runs?.length) {
    return <EmptyState title="No runs yet" message="Your training runs will appear here." />
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-3 py-2 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {runs.map((run) => (
            <RunRow
              key={run.id}
              run={run}
              modelName={modelNames.get(run.modelId)}
              isBest={run.id === bestRunId}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
