import api from './http.js'
import {
  createProject,
  createRun,
  deleteRun,
  fetchAll,
  importRuns,
  runFormErrors,
  toApiRun,
  toModel,
  toRun,
} from './runs.js'

vi.mock('./http.js', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }))

const apiRun = {
  id: 40,
  name: 'mlp-32-adam',
  project: 4,
  project_name: 'Digits baseline',
  dataset: 'digits',
  owner: 'maryam',
  ml_model: 2,
  ml_model_name: 'MLP 32',
  optimizer: 'adam',
  learning_rate: 0.01,
  batch_size: 32,
  epochs: 32,
  accuracy: 98.67,
  loss: 0.0008,
  notes: '',
  tags: ['Adam'],
  is_top: true,
  can_edit: true,
  created_at: '2026-09-30T11:12:25.186568Z',
  updated_at: '2026-10-01T11:03:19.781235Z',
}

describe('runs API', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it("turns the backend's run into the app's shape", () => {
    expect(toRun(apiRun)).toEqual({
      id: 40,
      name: 'mlp-32-adam',
      projectId: '4',
      projectName: 'Digits baseline',
      dataset: 'digits',
      owner: 'maryam',
      modelId: '2',
      optimizer: 'adam',
      learningRate: 0.01,
      batchSize: 32,
      epochs: 32,
      accuracy: 98.67,
      loss: 0.0008,
      notes: null,
      tags: ['Adam'],
      canEdit: true,
      createdAt: '2026-09-30',
    })
  })

  it('describes a model by its number of hidden layers', () => {
    expect(toModel({ id: 2, name: 'MLP 128-64', hidden_layers: '128,64', layer_sizes: [128, 64] })).toEqual({
      id: '2',
      name: 'MLP 128-64',
      family: '2 hidden layers',
    })
  })

  it("sends a new run in the backend's shape and returns the saved run", async () => {
    api.post.mockResolvedValue({ data: apiRun })
    const run = {
      projectId: '4',
      modelId: '2',
      name: 'mlp-32-adam',
      optimizer: 'adam',
      learningRate: 0.01,
      batchSize: 32,
      epochs: 32,
      accuracy: 98.67,
      loss: null,
      notes: null,
    }

    const saved = await createRun(run)

    expect(api.post).toHaveBeenCalledWith('runs/', toApiRun(run))
    expect(toApiRun(run)).toMatchObject({ project: 4, ml_model: 2, learning_rate: 0.01, batch_size: 32, notes: '' })
    expect(saved.id).toBe(40)
  })

  it('creates a project from a name and a dataset slug', async () => {
    api.post.mockResolvedValue({ data: { id: 9, name: 'Fresh', dataset: 'digits', owner: 'maryam', run_count: 0 } })

    const project = await createProject('Fresh', 'digits')

    expect(api.post).toHaveBeenCalledWith('projects/', { name: 'Fresh', dataset: 'digits' })
    expect(project).toEqual({ id: '9', name: 'Fresh', dataset: 'digits', owner: 'maryam' })
  })

  it('imports many runs into one project, in one request', async () => {
    const skipped = [{ index: 1, name: 'dup', errors: { name: ['Taken.'] } }]
    api.post.mockResolvedValue({ data: { created: [apiRun], skipped } })
    const fileRun = { name: 'mlp-32-adam', modelId: '2', optimizer: 'adam', learningRate: 0.01, batchSize: 32, epochs: 32, accuracy: 98.67, loss: null, notes: null }

    const result = await importRuns('4', [fileRun])

    const [url, body] = api.post.mock.calls[0]
    expect(url).toBe('runs/import/')
    expect(body.project).toBe(4)
    expect(body.runs[0]).toMatchObject({ ml_model: 2, name: 'mlp-32-adam', learning_rate: 0.01 })
    expect(body.runs[0]).not.toHaveProperty('project')
    expect(result.created[0].modelId).toBe('2')
    expect(result.skipped).toEqual(skipped)
  })

  it('deletes a run by id', async () => {
    api.delete.mockResolvedValue({})

    await deleteRun(40)

    expect(api.delete).toHaveBeenCalledWith('runs/40/')
  })

  it('follows next until every page is loaded', async () => {
    api.get
      .mockResolvedValueOnce({ data: { count: 3, next: 'http://localhost/api/v1/runs/?page=2', results: [1, 2] } })
      .mockResolvedValueOnce({ data: { count: 3, next: null, results: [3] } })

    expect(await fetchAll('runs/')).toEqual([1, 2, 3])
    expect(api.get).toHaveBeenLastCalledWith('http://localhost/api/v1/runs/?page=2', { signal: undefined })
  })

  it('treats an answer without results as an error', async () => {
    api.get.mockResolvedValue({ data: '<!doctype html>' })

    await expect(fetchAll('runs/')).rejects.toThrow('Unexpected response for runs/')
  })

  it("maps the backend's field names to the form's", () => {
    const error = {
      response: {
        status: 400,
        data: { batch_size: ['The batch size (5000) is larger than the number of samples.'], learning_rate: ['Too big.'], name: ['Taken.'] },
      },
    }

    expect(runFormErrors(error)).toEqual({
      batchSize: 'The batch size (5000) is larger than the number of samples.',
      learningRate: 'Too big.',
      name: 'Taken.',
    })
  })
})
