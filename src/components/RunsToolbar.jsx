// Controlled search input and model filter. The values come from the reducer state in
// RunsDashboard and every change is reported back through the handler props.
const controlClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:placeholder:text-slate-600'

export default function RunsToolbar({
  query = '',
  modelId = '',
  models = [],
  shownCount = 0,
  totalCount = 0,
  onSearch,
  onFilterModel,
  onReset,
}) {
  const hasFilters = query !== '' || modelId !== ''

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor="run-search" className="sr-only">
        Search runs
      </label>
      <input
        id="run-search"
        type="search"
        placeholder="Search names and notes"
        value={query}
        onChange={(event) => onSearch(event.target.value)}
        className={`${controlClass} w-full min-w-0 sm:w-auto sm:max-w-xs sm:flex-1`}
      />

      <label htmlFor="model-filter" className="sr-only">
        Filter by model
      </label>
      <select
        id="model-filter"
        value={modelId}
        onChange={(event) => onFilterModel(event.target.value)}
        className={controlClass}
      >
        <option value="">All models</option>
        {models.map((model) => (
          <option key={model.id} value={model.id}>
            {model.name}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:bg-slate-800"
        >
          Clear filters
        </button>
      )}

      <p aria-live="polite" className="ml-auto text-sm text-slate-500 dark:text-slate-400">
        Showing {shownCount} of {totalCount} runs
      </p>
    </div>
  )
}
