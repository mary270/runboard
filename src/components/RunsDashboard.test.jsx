import { fireEvent, render, screen } from '@testing-library/react'
import useRunsStore from '../store/useRunsStore.js'
import RunsDashboard from './RunsDashboard.jsx'

const models = [{ id: 'vit-b-16', name: 'ViT-B/16', family: 'Transformer' }]
const runs = [
  { id: 'r1', name: 'vit-finetune', modelId: 'vit-b-16', optimizer: 'adamw', learningRate: 0.0001, batchSize: 16, epochs: 15, accuracy: 91.4, loss: 0.22 },
  { id: 'r2', name: 'vit-high-lr', modelId: 'vit-b-16', optimizer: 'adamw', learningRate: 0.001, batchSize: 16, epochs: 15, accuracy: 79.3, loss: 0.58 },
]

describe('RunsDashboard', () => {
  beforeEach(() => {
    useRunsStore.setState({ runs, hasSeeded: true })
  })

  it('lazy-loads the charts when the Charts view is chosen', async () => {
    render(<RunsDashboard models={models} />)
    expect(screen.getByRole('table')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Charts' }))

    expect(await screen.findByText('Accuracy by run')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /scatter plot/i })).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Charts' })).toHaveAttribute('aria-pressed', 'true')
  })
})
