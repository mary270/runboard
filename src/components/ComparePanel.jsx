// Shows the selected runs side by side. Rows where the runs differ are highlighted, and the
// best accuracy and loss are marked. Missing values render as a dash, never "null".
import { useMemo } from 'react'
import compareRuns from '../utils/compareRuns.js'
import { OPTIMIZER_LABELS } from '../utils/labels.js'
import EmptyState from './EmptyState.jsx'

function formatValue(key, value, modelNames) {
  if (value == null) return '—'
  if (key === 'modelId') return modelNames.get(value) ?? value
  if (key === 'optimizer') return OPTIMIZER_LABELS[value] ?? value
  if (key === 'accuracy') return `${value.toFixed(1)}%`
  return String(value)
}

export default function ComparePanel({ runs = [], models = [], onClose }) {
  const modelNames = useMemo(() => new Map(models.map((m) => [m.id, m.name])), [models])
  const rows = useMemo(() => compareRuns(runs), [runs])

  return (
    <section
      aria-labelledby="compare-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 id="compare-heading" className="font-semibold">
          Comparing {runs.length} runs
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-3 py-1.5 text-sm hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-800"
        >
          Close
        </button>
      </div>

      {runs.length < 2 ? (
        <EmptyState title="Select at least 2 runs" message="Tick the boxes in the table to choose runs to compare." />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Setting
                  </th>
                  {runs.map((run) => (
                    <th key={run.id} scope="col" className="px-3 py-2 font-medium whitespace-nowrap text-slate-900 dark:text-slate-100">
                      {run.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((row) => (
                  <tr key={row.key} className={row.differs ? 'bg-amber-50 dark:bg-amber-950/30' : undefined}>
                    <th scope="row" className="px-3 py-2 font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {row.label}
                    </th>
                    {row.values.map((value, index) => {
                      const isBest = row.bestIndexes.includes(index)
                      return (
                        <td
                          key={runs[index].id}
                          className={`px-3 py-2 tabular-nums ${isBest ? 'font-semibold text-emerald-700 dark:text-emerald-400' : ''}`}
                        >
                          {formatValue(row.key, value, modelNames)}
                          {isBest && <span className="ml-1 text-xs">(best)</span>}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="mr-1 inline-block h-3 w-3 rounded-sm bg-amber-100 align-middle dark:bg-amber-900" aria-hidden="true" />
            Highlighted rows differ between the selected runs.
          </p>
        </>
      )}
    </section>
  )
}
