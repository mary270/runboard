import { buildExport, exportFileName, parseImportedRuns } from './runsFile.js'

const run = {
  id: 'run-001',
  name: 'vit-finetune',
  modelId: 'vit-b-16',
  optimizer: 'adamw',
  learningRate: 0.0001,
  batchSize: 16,
  epochs: 15,
  accuracy: 91.4,
  loss: 0.22,
  notes: null,
  createdAt: '2026-09-10',
}

describe('buildExport and exportFileName', () => {
  it('wraps the runs with app, version, and export time', () => {
    const now = new Date('2026-09-24T10:00:00Z')
    expect(buildExport([run], now)).toEqual({
      app: 'runboard',
      version: 1,
      exportedAt: '2026-09-24T10:00:00.000Z',
      runs: [run],
    })
    expect(exportFileName(now)).toBe('runboard-runs-2026-09-24.json')
  })
})

describe('parseImportedRuns', () => {
  it('reads a file that RunBoard exported', () => {
    const { runs, skipped } = parseImportedRuns(JSON.stringify(buildExport([run])))
    expect(skipped).toBe(0)
    expect(runs).toHaveLength(1)
    expect(runs[0]).toMatchObject({ name: 'vit-finetune', accuracy: 91.4 })
  })

  it('reads a plain array of runs', () => {
    expect(parseImportedRuns(JSON.stringify([run])).runs).toHaveLength(1)
  })

  it('drops ids and unknown fields', () => {
    const [imported] = parseImportedRuns(JSON.stringify([{ ...run, extra: '<b>x</b>' }])).runs
    expect(imported).not.toHaveProperty('id')
    expect(imported).not.toHaveProperty('extra')
  })

  it('fills missing optional fields with null', () => {
    const { loss: _loss, notes: _notes, createdAt: _createdAt, ...required } = run
    const [imported] = parseImportedRuns(JSON.stringify([required])).runs
    expect(imported).toMatchObject({ loss: null, notes: null, createdAt: null })
  })

  it('skips invalid runs and counts them', () => {
    const bad = [{ ...run, accuracy: 120 }, { ...run, name: '' }, { ...run, batchSize: 1.5 }, null, 'text']
    const { runs, skipped } = parseImportedRuns(JSON.stringify([run, ...bad]))
    expect(runs).toHaveLength(1)
    expect(skipped).toBe(5)
  })

  it('throws a friendly error for invalid JSON or the wrong shape', () => {
    expect(() => parseImportedRuns('not json')).toThrow("isn't valid JSON")
    expect(() => parseImportedRuns('{"hello": 1}')).toThrow("doesn't contain a list of runs")
  })
})
