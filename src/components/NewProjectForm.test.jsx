import { fireEvent, render, screen } from '@testing-library/react'
import NewProjectForm from './NewProjectForm.jsx'

const datasets = [
  { slug: 'digits', name: 'Handwritten digits', samples: 1797 },
  { slug: 'breast-cancer', name: 'Breast cancer', samples: 569 },
]

function renderForm(onSubmit = vi.fn().mockResolvedValue()) {
  render(<NewProjectForm datasets={datasets} onSubmit={onSubmit} onCancel={() => {}} />)
  return onSubmit
}

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('NewProjectForm', () => {
  it('sends the trimmed name and the chosen dataset', () => {
    const onSubmit = renderForm()
    type('Project name', '  Cancer baseline  ')
    type('Dataset', 'breast-cancer')
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }))

    expect(onSubmit).toHaveBeenCalledWith('Cancer baseline', 'breast-cancer')
  })

  it('needs a name before asking the backend', () => {
    const onSubmit = renderForm()
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Enter a project name.')).toBeInTheDocument()
  })

  it("shows the backend's message for a name already used", async () => {
    const taken = { response: { status: 400, data: { name: ['You already have a project with this name.'] } } }
    renderForm(vi.fn().mockRejectedValue(taken))
    type('Project name', 'Digits baseline')
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }))

    expect(await screen.findByText('You already have a project with this name.')).toBeInTheDocument()
    expect(screen.getByLabelText('Project name')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: 'Create project' })).toBeEnabled()
  })
})
