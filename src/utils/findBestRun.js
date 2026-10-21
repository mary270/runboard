// Pure function: returns the run with the highest accuracy, or null when there is none.
// Runs with a missing or non-numeric accuracy are skipped. On a tie, the earlier run wins.
export default function findBestRun(runs) {
  let best = null
  for (const run of runs ?? []) {
    const accuracy = run?.accuracy
    if (typeof accuracy !== 'number' || Number.isNaN(accuracy)) continue
    if (!best || accuracy > best.accuracy) best = run
  }
  return best
}
