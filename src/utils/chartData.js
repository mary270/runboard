// Pure helpers that turn runs into chart-ready numbers. Keeping the math here, outside the
// components, makes it easy to unit test and keeps the chart components presentational.

const hasNumber = (value) => typeof value === 'number' && Number.isFinite(value)

// Runs with an accuracy, highest first, for the bar chart.
export function accuracyBars(runs) {
  return (runs ?? [])
    .filter((run) => hasNumber(run?.accuracy))
    .sort((a, b) => b.accuracy - a.accuracy)
}

// Places each run on a learning-rate (log scale) vs accuracy grid, with x and y from 0 to 1.
// Learning rates span several orders of magnitude, so a log scale keeps 0.0001 and 0.01
// readable on the same axis.
export function learningRateScatter(runs) {
  const usable = (runs ?? []).filter((run) => hasNumber(run?.accuracy) && hasNumber(run?.learningRate) && run.learningRate > 0)
  if (usable.length === 0) return { points: [], xTicks: [], yTicks: [] }

  const logs = usable.map((run) => Math.log10(run.learningRate))
  const minExp = Math.floor(Math.min(...logs))
  const maxExp = Math.max(Math.ceil(Math.max(...logs)), minExp + 1)

  const accuracies = usable.map((run) => run.accuracy)
  const minY = Math.max(0, Math.floor(Math.min(...accuracies) / 10) * 10)
  const maxY = Math.max(Math.min(100, Math.ceil(Math.max(...accuracies) / 10) * 10), minY + 10)

  const points = usable.map((run) => ({
    run,
    x: (Math.log10(run.learningRate) - minExp) / (maxExp - minExp),
    y: (run.accuracy - minY) / (maxY - minY),
  }))

  const xTicks = []
  for (let exp = minExp; exp <= maxExp; exp += 1) {
    xTicks.push({ value: 10 ** exp, label: `1e${exp}`, position: (exp - minExp) / (maxExp - minExp) })
  }

  const yTicks = []
  for (let value = minY; value <= maxY; value += 10) {
    yTicks.push({ value, label: `${value}%`, position: (value - minY) / (maxY - minY) })
  }

  return { points, xTicks, yTicks }
}
