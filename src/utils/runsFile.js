// Pure helpers for exporting runs to a JSON file and reading them back in.

export const EXPORT_VERSION = 1

export function buildExport(runs, now = new Date()) {
  return {
    app: 'runboard',
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    runs: runs ?? [],
  }
}

export function exportFileName(now = new Date()) {
  return `runboard-runs-${now.toISOString().slice(0, 10)}.json`
}

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value)
const isOptionalText = (value) => value == null || typeof value === 'string'

function isValidRun(run) {
  return (
    run != null &&
    typeof run === 'object' &&
    typeof run.name === 'string' &&
    run.name.trim() !== '' &&
    typeof run.modelId === 'string' &&
    typeof run.optimizer === 'string' &&
    isNumber(run.learningRate) &&
    run.learningRate > 0 &&
    Number.isInteger(run.batchSize) &&
    run.batchSize >= 1 &&
    Number.isInteger(run.epochs) &&
    run.epochs >= 1 &&
    isNumber(run.accuracy) &&
    run.accuracy >= 0 &&
    run.accuracy <= 100 &&
    (run.loss == null || (isNumber(run.loss) && run.loss >= 0)) &&
    isOptionalText(run.notes) &&
    isOptionalText(run.createdAt)
  )
}

// Keep only the fields RunBoard knows about, so unexpected keys in a file never reach
// the store. Ids are not kept: the store gives every imported run a fresh one.
function pickRunFields(run) {
  return {
    name: run.name.trim(),
    modelId: run.modelId,
    optimizer: run.optimizer,
    learningRate: run.learningRate,
    batchSize: run.batchSize,
    epochs: run.epochs,
    accuracy: run.accuracy,
    loss: run.loss ?? null,
    notes: run.notes ?? null,
    createdAt: run.createdAt ?? null,
  }
}

// Accepts a RunBoard export ({ runs: [...] }) or a plain array of runs.
// Returns the valid runs and how many entries were skipped; throws if the text is not a
// usable runs file at all.
export function parseImportedRuns(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error("That file isn't valid JSON.")
  }

  const list = Array.isArray(data) ? data : data?.runs
  if (!Array.isArray(list)) {
    throw new Error("That file doesn't contain a list of runs.")
  }

  const runs = list.filter(isValidRun).map(pickRunFields)
  return { runs, skipped: list.length - runs.length }
}
