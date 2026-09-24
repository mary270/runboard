import { accuracyBars, learningRateScatter } from './chartData.js'

const runs = [
  { id: 'a', learningRate: 0.01, accuracy: 71.8 },
  { id: 'b', learningRate: 0.001, accuracy: 84.1 },
  { id: 'c', learningRate: 0.0001, accuracy: 91.4 },
  { id: 'd', learningRate: null, accuracy: 88 },
  { id: 'e', learningRate: 0.001, accuracy: null },
]

describe('accuracyBars', () => {
  it('keeps runs with an accuracy, highest first', () => {
    expect(accuracyBars(runs).map((run) => run.id)).toEqual(['c', 'd', 'b', 'a'])
  })

  it('handles null and does not change the input', () => {
    const copy = [...runs]
    accuracyBars(runs)
    expect(runs).toEqual(copy)
    expect(accuracyBars(null)).toEqual([])
  })
})

describe('learningRateScatter', () => {
  it('skips runs missing a learning rate or accuracy', () => {
    const { points } = learningRateScatter(runs)
    expect(points.map((point) => point.run.id)).toEqual(['a', 'b', 'c'])
  })

  it('places learning rates on a log scale between 0 and 1', () => {
    const { points, xTicks } = learningRateScatter(runs)
    expect(points.map((point) => point.x)).toEqual([1, 0.5, 0])
    expect(xTicks.map((tick) => tick.label)).toEqual(['1e-4', '1e-3', '1e-2'])
  })

  it('rounds the accuracy axis to tens', () => {
    const { yTicks, points } = learningRateScatter(runs)
    expect(yTicks[0].value).toBe(70)
    expect(yTicks.at(-1).value).toBe(100)
    points.forEach((point) => {
      expect(point.y).toBeGreaterThanOrEqual(0)
      expect(point.y).toBeLessThanOrEqual(1)
    })
  })

  it('still draws a valid axis for a single run', () => {
    const { points, xTicks, yTicks } = learningRateScatter([{ id: 'x', learningRate: 0.001, accuracy: 90 }])
    expect(points).toHaveLength(1)
    expect(xTicks.length).toBeGreaterThanOrEqual(2)
    expect(yTicks.length).toBeGreaterThanOrEqual(2)
  })

  it('returns empty data when nothing can be plotted', () => {
    expect(learningRateScatter(null)).toEqual({ points: [], xTicks: [], yTicks: [] })
  })
})
