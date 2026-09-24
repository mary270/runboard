// Concept: stateless component and handling null props. Optional values such as loss
// can be null in the data, so each cell falls back with ?? instead of printing "null".
// Concept: performance. React.memo skips re-rendering a row when its props are unchanged,
// so typing in the search box only re-renders rows that actually change.
import { memo } from 'react'
import { OPTIMIZER_LABELS } from '../utils/labels.js'

const MISSING = <span className="text-slate-400 dark:text-slate-600">—</span>

export default memo(function RunRow({ run, modelName, isBest = false, isSelected = false, onToggleSelect }) {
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
    </tr>
  )
})
