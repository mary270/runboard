// Reads the runs from the Zustand store and passes them down as props to stateless
// components. useMemo keeps the best-run lookup from re-running on unrelated renders.
import { useMemo } from 'react'
import useRunsStore from '../store/useRunsStore.js'
import findBestRun from '../utils/findBestRun.js'
import StatCard from './StatCard.jsx'
import RunsTable from './RunsTable.jsx'

export default function RunsDashboard({ models = [] }) {
  const runs = useRunsStore((state) => state.runs)
  const bestRun = useMemo(() => findBestRun(runs), [runs])

  return (
    <section aria-labelledby="runs-heading" className="mt-8 space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Total runs" value={runs.length} />
        <StatCard label="Best accuracy" value={bestRun ? `${bestRun.accuracy.toFixed(1)}%` : undefined} />
        <StatCard label="Best run" value={bestRun?.name} />
      </div>

      <h3 id="runs-heading" className="sr-only">
        Training runs
      </h3>
      <RunsTable runs={runs} models={models} bestRunId={bestRun?.id} />
    </section>
  )
}
