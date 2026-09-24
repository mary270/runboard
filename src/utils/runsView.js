// Concept: useReducer. All the table's view options (search, model filter, sort) live in
// one state object, and every change goes through viewReducer as a named action.

export const initialViewState = {
  query: '',
  modelId: '',
  sortKey: 'accuracy',
  sortDirection: 'desc',
}

export function viewReducer(state, action) {
  switch (action.type) {
    case 'search':
      return { ...state, query: action.query }
    case 'filterModel':
      return { ...state, modelId: action.modelId }
    case 'sort':
      // Clicking the current column flips the direction; a new column starts high to low.
      return state.sortKey === action.key
        ? { ...state, sortDirection: state.sortDirection === 'asc' ? 'desc' : 'asc' }
        : { ...state, sortKey: action.key, sortDirection: 'desc' }
    case 'reset':
      return initialViewState
    default:
      throw new Error(`Unknown view action: ${action.type}`)
  }
}

function compareValues(a, b) {
  if (typeof a === 'string' && typeof b === 'string') {
    return a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true })
  }
  return a - b
}

// Pure function: returns a new filtered and sorted array and never changes `runs`.
// Missing values (null or undefined) always sort to the bottom, whatever the direction.
export function applyView(runs, view) {
  const query = view.query.trim().toLowerCase()

  const visible = (runs ?? []).filter((run) => {
    if (view.modelId && run.modelId !== view.modelId) return false
    if (!query) return true
    return [run.name, run.notes].some((text) => text?.toLowerCase().includes(query))
  })

  const direction = view.sortDirection === 'asc' ? 1 : -1
  return visible.sort((runA, runB) => {
    const a = runA[view.sortKey]
    const b = runB[view.sortKey]
    if (a == null && b == null) return 0
    if (a == null) return 1
    if (b == null) return -1
    return compareValues(a, b) * direction
  })
}

export function isFiltered(view) {
  return view.query.trim() !== '' || view.modelId !== ''
}
