// Concept: code splitting. This component is loaded with React.lazy from RunsDashboard,
// so its code is only downloaded when the user opens the Charts tab.
// The charts are plain HTML and SVG, so no chart library is added to the bundle.
import { useMemo } from 'react'
import { accuracyBars, learningRateScatter } from '../utils/chartData.js'
import EmptyState from './EmptyState.jsx'

function ChartCard({ title, description, children }) {
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <figcaption className="mb-4">
        <h4 className="font-semibold">{title}</h4>
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </figcaption>
      {children}
    </figure>
  )
}

function AccuracyBarChart({ runs, bestRunId }) {
  const bars = useMemo(() => accuracyBars(runs), [runs])
  if (bars.length === 0) return <p className="text-sm text-slate-500">No runs with an accuracy to show.</p>

  return (
    <ul className="space-y-2">
      {bars.map((run) => {
        const isBest = run.id === bestRunId
        return (
          <li key={run.id} className="grid grid-cols-[minmax(0,8rem)_1fr_3.5rem] items-center gap-3 text-sm sm:grid-cols-[minmax(0,12rem)_1fr_3.5rem]">
            <span className="truncate text-slate-600 dark:text-slate-300" title={run.name}>
              {run.name}
            </span>
            <span className="h-4 rounded bg-slate-100 dark:bg-slate-800">
              <span
                className={`block h-4 rounded ${isBest ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                style={{ width: `${run.accuracy}%` }}
              />
            </span>
            <span className="text-right font-medium tabular-nums">{run.accuracy.toFixed(1)}%</span>
          </li>
        )
      })}
    </ul>
  )
}

const PLOT = { width: 560, height: 260, left: 48, right: 16, top: 12, bottom: 36 }

function LearningRateScatter({ runs, bestRunId }) {
  const { points, xTicks, yTicks } = useMemo(() => learningRateScatter(runs), [runs])
  if (points.length === 0) return <p className="text-sm text-slate-500">No runs with a learning rate and accuracy to plot.</p>

  const innerW = PLOT.width - PLOT.left - PLOT.right
  const innerH = PLOT.height - PLOT.top - PLOT.bottom
  const toX = (x) => PLOT.left + x * innerW
  const toY = (y) => PLOT.top + (1 - y) * innerH

  return (
    <svg
      viewBox={`0 0 ${PLOT.width} ${PLOT.height}`}
      role="img"
      aria-label={`Scatter plot of accuracy against learning rate for ${points.length} runs`}
      className="h-auto w-full text-slate-400 dark:text-slate-500"
    >
      {yTicks.map((tick) => (
        <g key={tick.value}>
          <line x1={PLOT.left} x2={PLOT.width - PLOT.right} y1={toY(tick.position)} y2={toY(tick.position)} stroke="currentColor" strokeOpacity="0.25" />
          <text x={PLOT.left - 8} y={toY(tick.position)} dy="0.32em" textAnchor="end" fontSize="11" fill="currentColor">
            {tick.label}
          </text>
        </g>
      ))}
      {xTicks.map((tick) => (
        <text key={tick.value} x={toX(tick.position)} y={PLOT.height - PLOT.bottom + 18} textAnchor="middle" fontSize="11" fill="currentColor">
          {tick.label}
        </text>
      ))}
      <text x={PLOT.left + innerW / 2} y={PLOT.height - 2} textAnchor="middle" fontSize="11" fill="currentColor">
        Learning rate (log scale)
      </text>

      {points.map(({ run, x, y }) => {
        const isBest = run.id === bestRunId
        return (
          <circle
            key={run.id}
            cx={toX(x)}
            cy={toY(y)}
            r={isBest ? 7 : 5}
            className={isBest ? 'fill-emerald-500' : 'fill-indigo-500'}
            fillOpacity="0.85"
          >
            <title>{`${run.name}: ${run.accuracy.toFixed(1)}% at learning rate ${run.learningRate}`}</title>
          </circle>
        )
      })}
    </svg>
  )
}

export default function ChartsView({ runs = [], bestRunId = null }) {
  if (!runs?.length) {
    return <EmptyState title="Nothing to chart" message="Add runs, or clear your filters, to see charts." />
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Accuracy by run" description="Highest first. The best run is green.">
        <AccuracyBarChart runs={runs} bestRunId={bestRunId} />
      </ChartCard>
      <ChartCard title="Accuracy vs learning rate" description="Hover a point to see its run.">
        <LearningRateScatter runs={runs} bestRunId={bestRunId} />
      </ChartCard>
    </div>
  )
}
