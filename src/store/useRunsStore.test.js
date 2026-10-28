import * as runsApi from '../api/runs.js'
import useRunsStore from './useRunsStore.js'

vi.mock('../api/runs.js', () => ({ createProject: vi.fn(), createRun: vi.fn(), deleteRun: vi.fn(), importRuns: vi.fn() }))

const first = { id: 1, name: 'first' }
const second = { id: 2, name: 'second' }
const names = () => useRunsStore.getState().runs.map((run) => run.name)

describe('useRunsStore', () => {
  beforeEach(() => {
    useRunsStore.setState({ runs: [first, second] })
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  it('adds the project the backend created', async () => {
    useRunsStore.setState({ projects: [] })
    runsApi.createProject.mockResolvedValue({ id: '9', name: 'Fresh', dataset: 'digits', owner: 'maryam' })

    await useRunsStore.getState().addProject('Fresh', 'digits')

    expect(runsApi.createProject).toHaveBeenCalledWith('Fresh', 'digits')
    expect(useRunsStore.getState().projects.map((project) => project.name)).toEqual(['Fresh'])
  })

  it('adds the imported runs the backend created, and returns what it skipped', async () => {
    runsApi.importRuns.mockResolvedValue({ created: [{ id: 3, name: 'imported' }], skipped: [{ index: 1 }] })

    const result = await useRunsStore.getState().importRuns('7', [{ name: 'a' }, { name: 'b' }])

    expect(runsApi.importRuns).toHaveBeenCalledWith('7', [{ name: 'a' }, { name: 'b' }])
    expect(names()).toEqual(['first', 'second', 'imported'])
    expect(result.skipped).toHaveLength(1)
  })

  it('adds the run the backend saved', async () => {
    runsApi.createRun.mockResolvedValue({ id: 3, name: 'saved' })

    await useRunsStore.getState().addRun({ name: 'typed' })

    expect(names()).toEqual(['first', 'second', 'saved'])
  })

  it('keeps the list as it was when the backend refuses a new run', async () => {
    runsApi.createRun.mockRejectedValue(new Error('400'))

    await expect(useRunsStore.getState().addRun({ name: 'typed' })).rejects.toThrow('400')
    expect(names()).toEqual(['first', 'second'])
  })

  it('removes a run only after the backend deleted it', async () => {
    runsApi.deleteRun.mockRejectedValueOnce(new Error('403'))
    await expect(useRunsStore.getState().deleteRun(1)).rejects.toThrow('403')
    expect(names()).toEqual(['first', 'second'])

    runsApi.deleteRun.mockResolvedValue({})
    await useRunsStore.getState().deleteRun(1)
    expect(names()).toEqual(['second'])
  })

  it('deleting several stops at the first failure and keeps what is left', async () => {
    runsApi.deleteRun.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('500'))

    await expect(useRunsStore.getState().deleteRuns([1, 2])).rejects.toThrow('500')
    expect(names()).toEqual(['second'])
  })
})
