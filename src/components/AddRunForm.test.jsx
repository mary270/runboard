import { fireEvent, render, screen } from '@testing-library/react'
import AddRunForm from './AddRunForm.jsx'

const models = [
  { id: 'resnet-50', name: 'ResNet-50', family: 'CNN' },
  { id: 'vit-b-16', name: 'ViT-B/16', family: 'Transformer' },
]

function renderForm() {
  const onSubmit = vi.fn()
  render(<AddRunForm models={models} onSubmit={onSubmit} onCancel={() => {}} />)
  return onSubmit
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
    fireEvent.change(screen.getByLabelText('Model'), { target: { value: 'vit-b-16' } })
    fireEvent.click(screen.getByLabelText('SGD'))
    type('Learning rate', '0.0001')
    type('Batch size', '16')
    type('Epochs', '30')
    type('Accuracy (%)', '92.3')
    fireEvent.click(screen.getByRole('button', { name: 'Save run' }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'vit-long',
      modelId: 'vit-b-16',
      optimizer: 'sgd',
      learningRate: 0.0001,
      batchSize: 16,
      epochs: 30,
      accuracy: 92.3,
      loss: null,
      notes: null,
    })
  })
})
