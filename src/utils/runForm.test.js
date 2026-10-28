import { emptyRunValues, toRun, validateRun } from './runForm.js'

const valid = {
  ...emptyRunValues('3', '7'),
  name: '  resnet-long  ',
  learningRate: '0.001',
  batchSize: '32',
  epochs: '20',
  accuracy: '88.5',
}

describe('validateRun', () => {
  it('returns no errors for valid values', () => {
    expect(validateRun(valid)).toEqual({})
  })

  it('reports every missing required field', () => {
    const errors = validateRun(emptyRunValues())
    expect(Object.keys(errors).sort()).toEqual(
      ['accuracy', 'batchSize', 'epochs', 'learningRate', 'modelId', 'name', 'projectId'].sort(),
    )
  })

  it('rejects out-of-range and non-integer numbers', () => {
    const errors = validateRun({
      ...valid,
      learningRate: '0',
      batchSize: '12.5',
      epochs: '-1',
      accuracy: '101',
      loss: '-0.2',
    })
    expect(Object.keys(errors).sort()).toEqual(
      ['accuracy', 'batchSize', 'epochs', 'learningRate', 'loss'].sort(),
    )
  })

  it('refuses a learning rate above 1, like the backend', () => {
    expect(validateRun({ ...valid, learningRate: '1.5' }).learningRate).toBe('Enter a learning rate above 0 and at most 1.')
    expect(validateRun({ ...valid, learningRate: '1' }).learningRate).toBeUndefined()
  })

  it('treats a whitespace-only name as missing', () => {
    expect(validateRun({ ...valid, name: '   ' }).name).toBeDefined()
  })
})

describe('toRun', () => {
  it('converts strings to numbers and trims the name', () => {
    expect(toRun(valid)).toMatchObject({
      name: 'resnet-long',
      projectId: '7',
      modelId: '3',
      learningRate: 0.001,
      batchSize: 32,
      epochs: 20,
      accuracy: 88.5,
    })
  })

  it('stores empty optional fields as null', () => {
    const run = toRun(valid)
    expect(run.loss).toBeNull()
    expect(run.notes).toBeNull()
  })

  it('keeps a loss of 0', () => {
    expect(toRun({ ...valid, loss: '0' }).loss).toBe(0)
  })
})
