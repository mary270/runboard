import { applyView, initialViewState, isFiltered, viewReducer } from './runsView.js'

const runs = [
  { id: 'a', name: 'resnet-baseline', modelId: 'resnet-50', accuracy: 84.1, loss: 0.46, notes: null },
  { id: 'b', name: 'vit-finetune', modelId: 'vit-b-16', accuracy: 91.4, loss: 0.22, notes: 'Pretrained on ImageNet' },
  { id: 'c', name: 'effnet-augment', modelId: 'efficientnet-b0', accuracy: 89.9, loss: null, notes: null },
  { id: 'd', name: 'vit-high-lr', modelId: 'vit-b-16', accuracy: 79.3, loss: 0.58 },
]

const ids = (list) => list.map((run) => run.id)

describe('viewReducer', () => {
  it('updates the search query and model filter', () => {
    let state = viewReducer(initialViewState, { type: 'search', query: 'vit' })
    state = viewReducer(state, { type: 'filterModel', modelId: 'vit-b-16' })
    expect(state).toMatchObject({ query: 'vit', modelId: 'vit-b-16' })
  })

  it('flips the direction when sorting by the current column', () => {
    const state = viewReducer(initialViewState, { type: 'sort', key: 'accuracy' })
    expect(state).toMatchObject({ sortKey: 'accuracy', sortDirection: 'asc' })
  })

  it('starts a new column sorted high to low', () => {
    const asc = { ...initialViewState, sortDirection: 'asc' }
    expect(viewReducer(asc, { type: 'sort', key: 'loss' })).toMatchObject({ sortKey: 'loss', sortDirection: 'desc' })
  })

  it('resets to the initial state', () => {
    const changed = { query: 'x', modelId: 'y', sortKey: 'loss', sortDirection: 'asc' }
    expect(viewReducer(changed, { type: 'reset' })).toBe(initialViewState)
  })

  it('throws on an unknown action', () => {
    expect(() => viewReducer(initialViewState, { type: 'nope' })).toThrow('Unknown view action')
  })
})

describe('applyView', () => {
  it('sorts by accuracy, highest first, by default', () => {
    expect(ids(applyView(runs, initialViewState))).toEqual(['b', 'c', 'a', 'd'])
  })

  it('searches run names and notes, ignoring case', () => {
    expect(ids(applyView(runs, { ...initialViewState, query: 'VIT' }))).toEqual(['b', 'd'])
    expect(ids(applyView(runs, { ...initialViewState, query: 'imagenet' }))).toEqual(['b'])
  })

  it('filters by model', () => {
    expect(ids(applyView(runs, { ...initialViewState, modelId: 'resnet-50' }))).toEqual(['a'])
  })

  it('keeps missing values at the bottom in both directions', () => {
    const byLoss = { ...initialViewState, sortKey: 'loss' }
    expect(ids(applyView(runs, { ...byLoss, sortDirection: 'asc' }))).toEqual(['b', 'a', 'd', 'c'])
    expect(ids(applyView(runs, { ...byLoss, sortDirection: 'desc' }))).toEqual(['d', 'a', 'b', 'c'])
  })

  it('sorts text columns alphabetically', () => {
    const view = { ...initialViewState, sortKey: 'name', sortDirection: 'asc' }
    expect(ids(applyView(runs, view))).toEqual(['c', 'a', 'b', 'd'])
  })

  it('does not change the original array and handles null', () => {
    const copy = [...runs]
    applyView(runs, initialViewState)
    expect(runs).toEqual(copy)
    expect(applyView(null, initialViewState)).toEqual([])
  })
})

describe('isFiltered', () => {
  it('is true only when a search or model filter is active', () => {
    expect(isFiltered(initialViewState)).toBe(false)
    expect(isFiltered({ ...initialViewState, query: ' ' })).toBe(false)
    expect(isFiltered({ ...initialViewState, modelId: 'vit-b-16' })).toBe(true)
  })
})
