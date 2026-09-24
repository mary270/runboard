// Reads the runs from the Zustand store and passes them down as props to stateless
// components. useMemo keeps the best-run lookup from re-running on unrelated renders.
import { useMemo, useState } from 'react'
import useRunsStore from '../store/useRunsStore.js'
import findBestRun from '../utils/findBestRun.js'
import StatCard from './StatCard.jsx'
import RunsTable from './RunsTable.jsx'
import AddRunForm from './AddRunForm.jsx'

export default function RunsDashboard({ models = [] }) {
  const runs = useRunsStore((state) => state.runs)
  const addRun = useRunsStore((state) => state.addRun)
  const [isAdding, setIsAdding] = useState(false)
  const bestRun = useMemo(() => findBestRun(runs), [runs])

  function handleAdd(run) {
    addRun(run)
    setIsAdding(false)
  }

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

      <RunsTable runs={runs} models={models} bestRunId={bestRun?.id} />
    </section>
  )
}
