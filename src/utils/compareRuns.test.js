import compareRuns from './compareRuns.js'

const runA = { id: 'a', modelId: 'resnet-50', optimizer: 'adam', learningRate: 0.001, epochs: 10, accuracy: 84.1, loss: 0.46 }
const runB = { id: 'b', modelId: 'resnet-50', optimizer: 'adam', learningRate: 0.0005, epochs: 20, accuracy: 88.7, loss: null }
const runC = { id: 'c', modelId: 'vit-b-16', optimizer: 'adamw', learningRate: 0.0001, epochs: 15, accuracy: 88.7, loss: 0.22 }

const field = (rows, key) => rows.find((row) => row.key === key)

describe('compareRuns', () => {
  it('returns one row per field with each run’s value', () => {
    const rows = compareRuns([runA, runB])
    expect(field(rows, 'learningRate').values).toEqual([0.001, 0.0005])
  })

  it('marks which fields differ between runs', () => {
    const rows = compareRuns([runA, runB])
    expect(field(rows, 'modelId').differs).toBe(false)
    expect(field(rows, 'epochs').differs).toBe(true)
  })

  it('turns missing values into null and counts them as a difference', () => {
    const rows = compareRuns([runA, runB])
    expect(field(rows, 'loss').values).toEqual([0.46, null])
    expect(field(rows, 'loss').differs).toBe(true)
    expect(field(rows, 'notes').values).toEqual([null, null])
    expect(field(rows, 'notes').differs).toBe(false)
  })

  it('picks the highest accuracy and lowest loss, ignoring nulls', () => {
    const rows = compareRuns([runA, runB, runC])
    expect(field(rows, 'loss').bestIndexes).toEqual([2])
  })

  it('marks every run that ties for best', () => {
    const rows = compareRuns([runA, runB, runC])
    expect(field(rows, 'accuracy').bestIndexes).toEqual([1, 2])
  })

  it('has no winner when the values are the same', () => {
    const rows = compareRuns([runB, { ...runB, id: 'b2' }])
    expect(field(rows, 'accuracy').bestIndexes).toEqual([])
  })

  it('handles null, empty, and null entries in the list', () => {
    expect(compareRuns(null)[0].values).toEqual([])
    expect(compareRuns([])[0].values).toEqual([])
    expect(compareRuns([runA, null])[0].values).toEqual(['resnet-50'])
  })
})
