import { render, screen, within } from '@testing-library/react'
import RunsTable from './RunsTable.jsx'

const models = [{ id: 'vit-b-16', name: 'ViT-B/16', family: 'Transformer' }]
const runs = [
  { id: 'r1', name: 'vit-finetune', modelId: 'vit-b-16', optimizer: 'adamw', accuracy: 91.4, loss: 0.22 },
  {
    id: 'r2',
    name: 'no-loss-logged',
    modelId: 'unknown-model',
    optimizer: 'sgd',
    learningRate: 0.01,
    batchSize: 32,
    epochs: 5,
    accuracy: 80,
    loss: null,
  },
]

describe('RunsTable', () => {
  it('shows an empty state when runs is empty or null', () => {
    const { rerender } = render(<RunsTable runs={[]} />)
    expect(screen.getByText('No runs yet')).toBeInTheDocument()

    rerender(<RunsTable runs={null} />)
    expect(screen.getByText('No runs yet')).toBeInTheDocument()
  })

  it('renders one row per run with model names and a Best badge', () => {
    render(<RunsTable runs={runs} models={models} bestRunId="r1" />)
    const bestRow = screen.getByText('vit-finetune').closest('tr')

    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(within(bestRow).getByText('ViT-B/16')).toBeInTheDocument()
    expect(within(bestRow).getByText('Best')).toBeInTheDocument()
  })

  it('shows a dash instead of null and falls back to the model id', () => {
    render(<RunsTable runs={runs} models={models} />)
    const row = screen.getByText('no-loss-logged').closest('tr')

    expect(row).not.toHaveTextContent('null')
    expect(within(row).getByText('unknown-model')).toBeInTheDocument()
    expect(within(row).getByText('—')).toBeInTheDocument()
  })
})
