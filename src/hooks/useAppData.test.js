import { act, renderHook, waitFor } from '@testing-library/react'
import client from '../api/client.js'
import useAppData from './useAppData.js'

vi.mock('../api/client.js', () => ({ default: { get: vi.fn() } }))

const models = [{ id: 'resnet-50', name: 'ResNet-50', family: 'CNN' }]
const sampleRuns = [{ id: 'run-001', name: 'baseline' }]

function mockSuccess() {
  client.get.mockImplementation((url) =>
    Promise.resolve({ data: url === 'models.json' ? models : sampleRuns }),
  )
}

describe('useAppData', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('loads both data files in parallel', async () => {
    mockSuccess()
    const { result } = renderHook(() => useAppData())

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.data).toEqual({ models, sampleRuns })
    expect(client.get).toHaveBeenCalledWith('models.json', expect.objectContaining({ signal: expect.any(AbortSignal) }))
    expect(client.get).toHaveBeenCalledWith('sample-runs.json', expect.objectContaining({ signal: expect.any(AbortSignal) }))
  })

  it('shows an error and recovers on retry', async () => {
    client.get.mockRejectedValue(new Error('Network Error'))
    const { result } = renderHook(() => useAppData())
    await waitFor(() => expect(result.current.status).toBe('error'))

    mockSuccess()
    act(() => result.current.retry())
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
  })

  it('treats a non-JSON response as an error', async () => {
    client.get.mockResolvedValue({ data: '<!doctype html><html></html>', config: { url: 'models.json' } })
    const { result } = renderHook(() => useAppData())
    await waitFor(() => expect(result.current.status).toBe('error'))
  })

  it('aborts pending requests on unmount', () => {
    client.get.mockReturnValue(new Promise(() => {}))
    const { unmount } = renderHook(() => useAppData())
    const { signal } = client.get.mock.calls[0][1]

    unmount()
    expect(signal.aborted).toBe(true)
  })
})
