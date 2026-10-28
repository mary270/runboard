// Pure helpers for exporting runs to a JSON file and reading them back in.
//
// Version 2 files name the model and the project ("MLP 64", "Digits baseline") instead of
// giving their database ids, so a file still makes sense on another account or server.
// Version 1 files (from when runs lived in the browser) give a modelId; they can still be
// read, and their runs import when that id matches a model here.

export const EXPORT_VERSION = 2

// models: the model list, to write each run's model by name.
export function buildExport(runs, models = [], now = new Date()) {
  const modelNames = new Map(models.map((model) => [model.id, model.name]))
  return {
    app: 'runboard',
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    runs: (runs ?? []).map((run) => ({
      name: run.name,
      project: run.projectName ?? null,
      dataset: run.dataset ?? null,
      model: modelNames.get(run.modelId) ?? null,
      optimizer: run.optimizer,
      learningRate: run.learningRate,
      batchSize: run.batchSize,
      epochs: run.epochs,
      accuracy: run.accuracy,
      loss: run.loss ?? null,
      notes: run.notes ?? null,
      createdAt: run.createdAt ?? null,
    })),
  }
}

export function exportFileName(now = new Date()) {
  return `runboard-runs-${now.toISOString().slice(0, 10)}.json`
}

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value)
const isOptionalText = (value) => value == null || typeof value === 'string'
const isText = (value) => typeof value === 'string' && value.trim() !== ''

function isValidRun(run) {
  return (
    run != null &&
    typeof run === 'object' &&
    isText(run.name) &&
    (isText(run.model) || isText(run.modelId)) &&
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
// the backend. Ids and projects are not kept: the runs go into the project the user picks.
function pickRunFields(run) {
  return {
    name: run.name.trim(),
    model: isText(run.model) ? run.model : null,
    modelId: isText(run.modelId) ? run.modelId : null,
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

// Finds each run's model in this server's list: by name (version 2), or by id (version 1).
// Returns the runs ready to send, with modelId set, and the ones whose model isn't here.
export function matchModels(runs, models) {
  const byName = new Map(models.map((model) => [model.name.toLowerCase(), model.id]))
  const ids = new Set(models.map((model) => model.id))
  const matched = []
  const unknown = []
  for (const run of runs) {
    const modelId = byName.get(run.model?.toLowerCase()) ?? (ids.has(run.modelId) ? run.modelId : null)
    if (modelId) matched.push({ ...run, modelId })
    else unknown.push(run)
  }
  return { matched, unknown }
}
