import { fireEvent, render, screen, within } from '@testing-library/react'
import { AuthContext } from '../context/AuthContext.js'
import useRunsStore from '../store/useRunsStore.js'
import RunsDashboard from './RunsDashboard.jsx'

const models = [{ id: '1', name: 'MLP 32', family: '1 hidden layer' }]
const datasets = [{ slug: 'digits', name: 'Handwritten digits', samples: 1797 }]
const runs = [
  { id: 1, name: 'mine', owner: 'maryam', modelId: '1', optimizer: 'adam', learningRate: 0.01, batchSize: 32, epochs: 15, accuracy: 91.4, loss: 0.22, canEdit: true },
  { id: 2, name: 'theirs', owner: 'other', modelId: '1', optimizer: 'sgd', learningRate: 0.1, batchSize: 32, epochs: 15, accuracy: 79.3, loss: 0.58, canEdit: false },
]

const researcher = {
  username: 'maryam',
  role: 'Researcher',
  permissions: { addProject: true, addRun: true, changeRun: true, deleteRun: true, viewAllRuns: false },
}
const reviewer = {
  username: 'rev',
  role: 'Reviewer',
  permissions: { addProject: false, addRun: false, changeRun: false, deleteRun: false, viewAllRuns: true },
}

function renderAs(user, { projects = [] } = {}) {
  useRunsStore.setState({ projects })
  render(
    <AuthContext.Provider value={{ user }}>
      <RunsDashboard models={models} datasets={datasets} />
    </AuthContext.Provider>,
  )
}

describe('RunsDashboard', () => {
  beforeEach(() => {
    useRunsStore.setState({ runs })
  })

  it('lazy-loads the charts when the Charts view is chosen', async () => {
    renderAs(researcher)
    expect(screen.getByRole('table')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Charts' }))

    expect(await screen.findByText('Accuracy by run')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /scatter plot/i })).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Charts' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('gives a researcher the add buttons and a delete button on their own runs only', () => {
    renderAs(researcher)

    expect(screen.getByRole('button', { name: '+ Add run' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '+ New project' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete mine' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete theirs' })).not.toBeInTheDocument()
    expect(screen.queryByText(/but not add, change, or delete/)).not.toBeInTheDocument()
  })

  it("shows a reviewer everyone's runs with their owners, read-only", () => {
    useRunsStore.setState({ runs: runs.map((run) => ({ ...run, canEdit: false })) })
    renderAs(reviewer)

    expect(screen.getByText(/You're a Reviewer: you can see everyone's runs, but not add, change, or delete them/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '+ Add run' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '+ New project' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete all' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Delete / })).not.toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Owner' })).toBeInTheDocument()
    expect(within(screen.getByText('theirs').closest('tr')).getByText('other')).toBeInTheDocument()
  })

  it('offers a new project when a run has no project to go in', () => {
    renderAs(researcher, { projects: [] })
    fireEvent.click(screen.getByRole('button', { name: '+ Add run' }))

    expect(screen.getByText('No projects yet')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '+ New project' }))

    expect(screen.getByRole('heading', { name: 'New project' })).toBeInTheDocument()
    expect(screen.getByLabelText('Dataset')).toHaveValue('digits')
  })

  it('opens the run form in the new project after creating it', async () => {
    const created = { id: '9', name: 'Fresh', dataset: 'digits', owner: 'maryam' }
    const addProject = vi.fn(async () => {
      useRunsStore.setState((state) => ({ projects: [...state.projects, created] }))
      return created
    })
    useRunsStore.setState({ addProject })
    renderAs(researcher, { projects: [] })

    fireEvent.click(screen.getByRole('button', { name: '+ New project' }))
    fireEvent.change(screen.getByLabelText('Project name'), { target: { value: 'Fresh' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }))

    expect(await screen.findByRole('heading', { name: 'New run' })).toBeInTheDocument()
    expect(addProject).toHaveBeenCalledWith('Fresh', 'digits')
    expect(screen.getByLabelText('Project')).toHaveValue('9')
  })
})
