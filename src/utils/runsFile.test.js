import { buildExport, exportFileName, matchModels, parseImportedRuns } from './runsFile.js'

const models = [
  { id: '4', name: 'MLP 32', family: '1 hidden layer' },
  { id: '5', name: 'MLP 64', family: '1 hidden layer' },
]

// A run as the app holds it (from the API).
const run = {
  id: 40,
  name: 'mlp-32-adam',
  projectId: '7',
  projectName: 'Digits baseline',
  dataset: 'digits',
  owner: 'maryam',
  modelId: '4',
  optimizer: 'adam',
  learningRate: 0.01,
  batchSize: 32,
  epochs: 15,
  accuracy: 91.4,
  loss: 0.22,
  notes: null,
  tags: ['Adam'],
  canEdit: true,
  createdAt: '2026-09-10',
}

// A run as the first version of RunBoard exported it (from localStorage).
const versionOneRun = {
  id: 'run-001',
  name: 'vit-finetune',
  modelId: 'vit-b-16',
  optimizer: 'adam',
  learningRate: 0.0001,
  batchSize: 16,
  epochs: 15,
  accuracy: 91.4,
  loss: 0.22,
  notes: null,
  createdAt: '2026-09-10',
}

describe('buildExport and exportFileName', () => {
  it('writes each run with its model and project by name, not by id', () => {
    const now = new Date('2026-09-24T10:00:00Z')

    expect(buildExport([run], models, now)).toEqual({
      app: 'runboard',
      version: 2,
      exportedAt: '2026-09-24T10:00:00.000Z',
      runs: [
        {
          name: 'mlp-32-adam',
          project: 'Digits baseline',
          dataset: 'digits',
          model: 'MLP 32',
          optimizer: 'adam',
          learningRate: 0.01,
          batchSize: 32,
          epochs: 15,
          accuracy: 91.4,
          loss: 0.22,
          notes: null,
          createdAt: '2026-09-10',
        },
      ],
    })
    expect(exportFileName(now)).toBe('runboard-runs-2026-09-24.json')
  })
})

describe('parseImportedRuns', () => {
  it('reads a file that RunBoard exported', () => {
    const { runs, skipped } = parseImportedRuns(JSON.stringify(buildExport([run], models)))

    expect(skipped).toBe(0)
    expect(runs).toHaveLength(1)
    expect(runs[0]).toMatchObject({ name: 'mlp-32-adam', model: 'MLP 32', modelId: null, accuracy: 91.4 })
  })

  it('still reads a version 1 file, with a modelId', () => {
    const [imported] = parseImportedRuns(JSON.stringify({ version: 1, runs: [versionOneRun] })).runs

    expect(imported).toMatchObject({ name: 'vit-finetune', model: null, modelId: 'vit-b-16' })
  })

  it('reads a plain array of runs', () => {
    expect(parseImportedRuns(JSON.stringify([versionOneRun])).runs).toHaveLength(1)
  })

  it('drops ids, projects, and unknown fields', () => {
    const [imported] = parseImportedRuns(JSON.stringify([{ ...versionOneRun, project: 'X', extra: '<b>x</b>' }])).runs

    expect(imported).not.toHaveProperty('id')
    expect(imported).not.toHaveProperty('project')
    expect(imported).not.toHaveProperty('extra')
  })

  it('fills missing optional fields with null', () => {
    const { loss: _loss, notes: _notes, createdAt: _createdAt, ...required } = versionOneRun
    const [imported] = parseImportedRuns(JSON.stringify([required])).runs

    expect(imported).toMatchObject({ loss: null, notes: null, createdAt: null })
  })

  it('skips invalid runs and counts them', () => {
    const bad = [
      { ...versionOneRun, accuracy: 120 },
      { ...versionOneRun, name: '' },
      { ...versionOneRun, batchSize: 1.5 },
      { ...versionOneRun, modelId: undefined },
      null,
      'text',
    ]
    const { runs, skipped } = parseImportedRuns(JSON.stringify([versionOneRun, ...bad]))

    expect(runs).toHaveLength(1)
    expect(skipped).toBe(6)
  })

  it('throws a friendly error for invalid JSON or the wrong shape', () => {
    expect(() => parseImportedRuns('not json')).toThrow("isn't valid JSON")
    expect(() => parseImportedRuns('{"hello": 1}')).toThrow("doesn't contain a list of runs")
  })
})

describe('matchModels', () => {
  it("finds the model by name (any case), or by this server's id", () => {
    const runs = [
      { name: 'by-name', model: 'mlp 64', modelId: null },
      { name: 'by-id', model: null, modelId: '4' },
      { name: 'unknown', model: 'ResNet-50', modelId: null },
      { name: 'old-id', model: null, modelId: 'vit-b-16' },
    ]

    const { matched, unknown } = matchModels(runs, models)

    expect(matched.map((r) => [r.name, r.modelId])).toEqual([
      ['by-name', '5'],
      ['by-id', '4'],
    ])
    expect(unknown.map((r) => r.name)).toEqual(['unknown', 'old-id'])
  })
})
