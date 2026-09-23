// Concept: stateless component with an event handler passed in as a prop.
export default function ErrorState({
  title = "Couldn't load data",
  message = 'Check your connection and try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="mx-auto mt-10 max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950"
    >
      <h2 className="text-lg font-semibold text-red-800 dark:text-red-200">{title}</h2>
      <p className="mt-2 text-sm text-red-700 dark:text-red-300">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          Retry
        </button>
      )}
    </div>
  )
}
