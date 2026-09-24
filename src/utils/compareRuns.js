// Pure function: lines up the selected runs field by field for the comparison view.
// For each field it returns the values (missing ones as null), whether they differ, and,
// for metrics, which run(s) have the best value.

export const COMPARE_FIELDS = [
  { key: 'modelId', label: 'Model' },
  { key: 'optimizer', label: 'Optimizer' },
  { key: 'learningRate', label: 'Learning rate' },
  { key: 'batchSize', label: 'Batch size' },
  { key: 'epochs', label: 'Epochs' },
  { key: 'accuracy', label: 'Accuracy', better: 'higher' },
  { key: 'loss', label: 'Loss', better: 'lower' },
  { key: 'notes', label: 'Notes' },
]

function findBestIndexes(values, better) {
  const numbers = values.filter((value) => typeof value === 'number')
  if (numbers.length === 0) return []
  const target = better === 'higher' ? Math.max(...numbers) : Math.min(...numbers)
  return values.flatMap((value, index) => (value === target ? [index] : []))
}

export default function compareRuns(runs, fields = COMPARE_FIELDS) {
  const list = (runs ?? []).filter(Boolean)

  return fields.map((field) => {
    const values = list.map((run) => run[field.key] ?? null)
    const differs = new Set(values).size > 1
    // Only mark a winner when the runs actually differ on this metric.
    const bestIndexes = field.better && differs ? findBestIndexes(values, field.better) : []
    return { ...field, values, differs, bestIndexes }
  })
}
