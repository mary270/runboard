import { fireEvent, render, screen } from '@testing-library/react'
import DataActions from './DataActions.jsx'

const models = [{ id: '4', name: 'MLP 32', family: '1 hidden layer' }]
const projects = [
  { id: '7', name: 'Digits baseline', dataset: 'digits', owner: 'maryam' },
  { id: '8', name: 'Cancer baseline', dataset: 'breast-cancer', owner: 'maryam' },
]
const fileRun = (name, model = 'MLP 32') => ({
  name,
  model,
  optimizer: 'adam',
  learningRate: 0.01,
  batchSize: 32,
  epochs: 10,
  accuracy: 90,
})

function chooseFile(content) {
  const input = document.querySelector('input[type="file"]')
  const file = new File([JSON.stringify(content)], 'runs.json', { type: 'application/json' })
  fireEvent.change(input, { target: { files: [file] } })
}

function renderActions(onImport) {
  render(<DataActions runs={[]} models={models} projects={projects} onImport={onImport} />)
}

describe('DataActions import', () => {
  it('sends the runs it can match to the chosen project and says what was skipped', async () => {
    const onImport = vi.fn().mockResolvedValue({
      created: [{ id: 1 }],
      skipped: [{ index: 1, name: 'twice', errors: { name: ['Run with this Project and Name already exists.'] } }],
    })
    renderActions(onImport)
    fireEvent.change(screen.getByLabelText('Import into'), { target: { value: '8' } })

    chooseFile({ version: 2, runs: [fileRun('one'), fileRun('twice'), fileRun('alien', 'ResNet-50'), { bad: true }] })

    expect(await screen.findByText(/Imported 1 of 4 runs/)).toBeInTheDocument()
    const [projectId, runs] = onImport.mock.calls[0]
    expect(projectId).toBe('8')
    expect(runs.map((run) => [run.name, run.modelId])).toEqual([
      ['one', '4'],
      ['twice', '4'],
    ])
    const message = screen.getByRole('status').textContent
    expect(message).toContain('1 not valid runs')
    expect(message).toContain("1 with a model this server doesn't have")
    expect(message).toContain('"twice": Run with this Project and Name already exists.')
  })

  it('does not call the backend when nothing in the file can be imported', async () => {
    const onImport = vi.fn()
    renderActions(onImport)

    chooseFile([fileRun('alien', 'ResNet-50')])

    expect(await screen.findByText('No runs in that file can be imported here.')).toBeInTheDocument()
    expect(onImport).not.toHaveBeenCalled()
  })

  it('shows why the import failed when the backend refuses the request', async () => {
    renderActions(vi.fn().mockRejectedValue({ response: { status: 400, data: { project: ['Choose one of your own projects.'] } } }))

    chooseFile([fileRun('one')])

    expect(await screen.findByText('Choose one of your own projects.')).toBeInTheDocument()
  })

  it('offers no import without a project to import into', () => {
    render(<DataActions runs={[]} models={models} projects={[]} onImport={vi.fn()} />)

    expect(screen.queryByRole('button', { name: 'Import JSON' })).not.toBeInTheDocument()
  })
})
