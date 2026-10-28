// The runs, models, and projects from the Django backend (/api/v1/).
//
// Django answers in snake_case and with numeric ids. The app keeps its own shape: camelCase,
// and model and project ids as strings, because <select> values are always strings and the
// filters compare them with ===. The to...() functions convert in one place.
import api from './http.js'
import { apiErrors } from './errors.js'

export function toModel(data) {
  const layers = data.layer_sizes.length
  return { id: String(data.id), name: data.name, family: `${layers} hidden layer${layers === 1 ? '' : 's'}` }
}

export function toProject(data) {
  return { id: String(data.id), name: data.name, dataset: data.dataset, owner: data.owner }
}

export function toDataset(data) {
  return { slug: data.slug, name: data.name, samples: data.samples }
}

export function toRun(data) {
  return {
    id: data.id,
    name: data.name,
    projectId: String(data.project),
    projectName: data.project_name,
    dataset: data.dataset,
    owner: data.owner,
    modelId: String(data.ml_model),
    optimizer: data.optimizer,
    learningRate: data.learning_rate,
    batchSize: data.batch_size,
    epochs: data.epochs,
    accuracy: data.accuracy,
    loss: data.loss,
    notes: data.notes || null,
    tags: data.tags,
    canEdit: data.can_edit,
    createdAt: data.created_at.slice(0, 10),
  }
}

// The app's run (from the add-run form) as the JSON the API expects.
export function toApiRun(run) {
  return { project: Number(run.projectId), ...toApiRunFields(run) }
}

// The same, without the project: an import sends the project once for all its runs.
function toApiRunFields(run) {
  return {
    ml_model: Number(run.modelId),
    name: run.name,
    optimizer: run.optimizer,
    learning_rate: run.learningRate,
    batch_size: run.batchSize,
    epochs: run.epochs,
    accuracy: run.accuracy,
    loss: run.loss,
    notes: run.notes ?? '',
  }
}

// The API's field names, mapped to the add-run form's, so a 400 shows next to the right field.
const FORM_FIELDS = {
  project: 'projectId',
  ml_model: 'modelId',
  learning_rate: 'learningRate',
  batch_size: 'batchSize',
}

export function runFormErrors(error) {
  const errors = {}
  for (const [field, message] of Object.entries(apiErrors(error))) {
    errors[FORM_FIELDS[field] ?? field] = message
  }
  return errors
}

// The list endpoints come in pages ({ count, next, results }). Follow `next` until the end.
export async function fetchAll(url, { signal } = {}) {
  const items = []
  let next = url
  while (next) {
    const { data } = await api.get(next, { signal })
    if (!Array.isArray(data?.results)) throw new Error(`Unexpected response for ${url}`)
    items.push(...data.results)
    next = data.next
  }
  return items
}

const PAGE = '?page_size=200'

export const fetchRuns = (options) => fetchAll(`runs/${PAGE}`, options).then((runs) => runs.map(toRun))
export const fetchModels = (options) => fetchAll(`models/${PAGE}`, options).then((models) => models.map(toModel))
export const fetchProjects = (options) =>
  fetchAll(`projects/${PAGE}`, options).then((projects) => projects.map(toProject))

export const fetchDatasets = (options) =>
  fetchAll(`datasets/${PAGE}`, options).then((datasets) => datasets.map(toDataset))

export const createProject = (name, dataset) =>
  api.post('projects/', { name, dataset }).then((response) => toProject(response.data))

export const createRun = (run) => api.post('runs/', toApiRun(run)).then((response) => toRun(response.data))

export const deleteRun = (id) => api.delete(`runs/${id}/`)

// Sends many runs to one project in one request. The backend checks each run and skips the
// ones that break a rule: { created: [runs], skipped: [{ index, name, errors }] }.
export const importRuns = (projectId, runs) =>
  api
    .post('runs/import/', { project: Number(projectId), runs: runs.map(toApiRunFields) })
    .then((response) => ({ created: response.data.created.map(toRun), skipped: response.data.skipped }))
