import { act, renderHook, waitFor } from '@testing-library/react'
import { fetchDatasets, fetchModels, fetchProjects, fetchRuns } from '../api/runs.js'
import useAppData from './useAppData.js'

vi.mock('../api/runs.js', () => ({
  fetchDatasets: vi.fn(),
  fetchModels: vi.fn(),
  fetchProjects: vi.fn(),
  fetchRuns: vi.fn(),
}))

const models = [{ id: '1', name: 'MLP 32', family: '1 hidden layer' }]
const projects = [{ id: '7', name: 'Digits baseline', dataset: 'digits', owner: 'maryam' }]
const runs = [{ id: 40, name: 'mlp-32-adam' }]
const datasets = [{ slug: 'digits', name: 'Handwritten digits', samples: 1797 }]
const fetchers = [fetchModels, fetchProjects, fetchRuns, fetchDatasets]

function mockSuccess() {
  fetchModels.mockResolvedValue(models)
  fetchProjects.mockResolvedValue(projects)
  fetchRuns.mockResolvedValue(runs)
  fetchDatasets.mockResolvedValue(datasets)
}

describe('useAppData', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('loads the models, projects, runs, and datasets in parallel', async () => {
    mockSuccess()
    const { result } = renderHook(() => useAppData())

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.data).toEqual({ models, projects, runs, datasets })
    for (const fetcher of fetchers) {
      expect(fetcher).toHaveBeenCalledWith({ signal: expect.any(AbortSignal) })
    }
  })

  it('shows an error and recovers on retry', async () => {
    mockSuccess()
    fetchRuns.mockRejectedValue(new Error('Network Error'))
    const { result } = renderHook(() => useAppData())
    await waitFor(() => expect(result.current.status).toBe('error'))

    mockSuccess()
    act(() => result.current.retry())
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
  })

  it('aborts pending requests on unmount', () => {
    for (const fetcher of fetchers) fetcher.mockReturnValue(new Promise(() => {}))
    const { unmount } = renderHook(() => useAppData())
    const { signal } = fetchRuns.mock.calls[0][0]

    unmount()
    expect(signal.aborted).toBe(true)
  })
})
