// Concept: stateless component and handling null props. Optional values such as loss
// can be null in the data, so each cell falls back with ?? instead of printing "null".
// Concept: performance. React.memo skips re-rendering a row when its props are unchanged,
// so typing in the search box only re-renders rows that actually change.
import { memo } from 'react'
import { OPTIMIZER_LABELS } from '../utils/labels.js'

const MISSING = <span className="text-slate-400 dark:text-slate-600">—</span>

// showOwner adds the owner's username, for Reviewers and Admins, who see everyone's runs.
// The delete button shows only on runs the user may change (run.canEdit from the API).
export default memo(function RunRow({
  run,
  modelName,
  isBest = false,
  isSelected = false,
  onToggleSelect,
  onDelete,
  showOwner = false,
}) {
  return (
    <tr className={isBest ? 'bg-emerald-50 dark:bg-emerald-950/40' : undefined}>
      {onToggleSelect && (
        <td className="py-2 pl-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(run.id)}
            aria-label={`Select ${run.name} to compare`}
            className="h-4 w-4 accent-indigo-600"
          />
        </td>
      )}
      {showOwner && <td className="px-3 py-2">{run.owner ?? MISSING}</td>}
      <td className="px-3 py-2 font-medium">
        <span className="flex items-center gap-2">
          {run.name}
          {isBest && (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
              Best
            </span>
          )}
        </span>
      </td>
      <td className="px-3 py-2">{modelName ?? run.modelId ?? MISSING}</td>
      <td className="px-3 py-2">{OPTIMIZER_LABELS[run.optimizer] ?? run.optimizer ?? MISSING}</td>
      <td className="px-3 py-2 tabular-nums">{run.learningRate ?? MISSING}</td>
      <td className="px-3 py-2 tabular-nums">{run.batchSize ?? MISSING}</td>
      <td className="px-3 py-2 tabular-nums">{run.epochs ?? MISSING}</td>
      <td className="px-3 py-2 font-semibold tabular-nums">
        {run.accuracy != null ? `${run.accuracy.toFixed(1)}%` : MISSING}
      </td>
      <td className="px-3 py-2 tabular-nums">{run.loss ?? MISSING}</td>
      {onDelete && (
        <td className="px-3 py-1 text-right">
          {run.canEdit !== false && (
            <button
              type="button"
              onClick={() => onDelete(run)}
              aria-label={`Delete ${run.name}`}
              className="rounded-md px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-600 dark:hover:bg-red-950"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path
                  fillRule="evenodd"
                  d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          )}
        </td>
      )}
    </tr>
  )
})
