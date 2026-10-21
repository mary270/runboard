import findBestRun from './findBestRun.js'

describe('findBestRun', () => {
  it('returns the run with the highest accuracy', () => {
    const runs = [
      { id: 'a', accuracy: 84.1 },
      { id: 'b', accuracy: 91.4 },
      { id: 'c', accuracy: 88.7 },
    ]
    expect(findBestRun(runs).id).toBe('b')
  })

  it('skips runs with a null, undefined, or non-numeric accuracy', () => {
    const runs = [
      { id: 'a', accuracy: null },
      { id: 'b' },
      { id: 'c', accuracy: '99' },
      { id: 'd', accuracy: Number.NaN },
      { id: 'e', accuracy: 70 },
    ]
    expect(findBestRun(runs).id).toBe('e')
  })

  it('keeps the earlier run on a tie', () => {
    const runs = [
      { id: 'a', accuracy: 90 },
      { id: 'b', accuracy: 90 },
    ]
    expect(findBestRun(runs).id).toBe('a')
  })

  it('returns null for an empty, null, or undefined list', () => {
    expect(findBestRun([])).toBeNull()
    expect(findBestRun(null)).toBeNull()
    expect(findBestRun(undefined)).toBeNull()
  })

  it('returns null when no run has an accuracy', () => {
    expect(findBestRun([{ id: 'a' }, null])).toBeNull()
  })
})
