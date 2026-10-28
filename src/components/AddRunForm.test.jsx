import { fireEvent, render, screen } from '@testing-library/react'
import AddRunForm from './AddRunForm.jsx'

const models = [
  { id: '1', name: 'MLP 32', family: '1 hidden layer' },
  { id: '2', name: 'MLP 128-64', family: '2 hidden layers' },
]
const projects = [
  { id: '7', name: 'Digits baseline', dataset: 'digits' },
  { id: '8', name: 'Breast cancer baseline', dataset: 'breast-cancer' },
]

function renderForm(onSubmit = vi.fn()) {
  render(<AddRunForm models={models} projects={projects} onSubmit={onSubmit} onCancel={() => {}} />)
  return onSubmit
}

function fillValidRun() {
  type('Run name', 'mlp-64-sgd')
  type('Learning rate', '0.01')
  type('Batch size', '16')
  type('Epochs', '30')
  type('Accuracy (%)', '92.3')
}

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('AddRunForm', () => {
  it('shows errors, focuses the first invalid field, and does not submit when empty', () => {
    const onSubmit = renderForm()
    fireEvent.click(screen.getByRole('button', { name: 'Save run' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Enter a run name.')).toBeInTheDocument()
    expect(screen.getByText('Enter an accuracy between 0 and 100.')).toBeInTheDocument()
    expect(screen.getByLabelText('Run name')).toHaveFocus()
    expect(screen.getByLabelText('Run name')).toHaveAttribute('aria-invalid', 'true')
  })

  it('clears a field error as soon as the user edits that field', () => {
    renderForm()
    fireEvent.click(screen.getByRole('button', { name: 'Save run' }))
    type('Run name', 'baseline')

    expect(screen.queryByText('Enter a run name.')).not.toBeInTheDocument()
  })

  it('submits a parsed run when every required field is valid', () => {
    const onSubmit = renderForm()
    type('Run name', 'vit-long')
    fireEvent.change(screen.getByLabelText('Project'), { target: { value: '8' } })
    fireEvent.change(screen.getByLabelText('Model'), { target: { value: '2' } })
    fireEvent.click(screen.getByLabelText('SGD'))
    type('Learning rate', '0.0001')
    type('Batch size', '16')
    type('Epochs', '30')
    type('Accuracy (%)', '92.3')
    fireEvent.click(screen.getByRole('button', { name: 'Save run' }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'vit-long',
      projectId: '8',
      modelId: '2',
      optimizer: 'sgd',
      learningRate: 0.0001,
      batchSize: 16,
      epochs: 30,
      accuracy: 92.3,
      loss: null,
      notes: null,
    })
  })

  it("shows the backend's errors next to their fields and keeps the form open", async () => {
    renderForm(vi.fn().mockRejectedValue({ name: 'Run with this Project and Name already exists.' }))
    fillValidRun()
    fireEvent.click(screen.getByRole('button', { name: 'Save run' }))

    expect(await screen.findByText('Run with this Project and Name already exists.')).toBeInTheDocument()
    expect(screen.getByLabelText('Run name')).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Save run' })).toBeEnabled()
  })

  it('shows an error about the whole form at the top', async () => {
    renderForm(vi.fn().mockRejectedValue({ form: 'Cannot reach the server.' }))
    fillValidRun()
    fireEvent.click(screen.getByRole('button', { name: 'Save run' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server.')
  })

  it('disables Save while the run is being saved', async () => {
    renderForm(vi.fn().mockReturnValue(new Promise(() => {})))
    fillValidRun()
    fireEvent.click(screen.getByRole('button', { name: 'Save run' }))

    expect(await screen.findByRole('button', { name: 'Saving…' })).toBeDisabled()
  })
})
