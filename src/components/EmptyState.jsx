// Concept: stateless component and the children prop. Renders a fallback when a list is
// empty; any children (for example an action button) render below the message.
export default function EmptyState({ title = 'Nothing to show', message, children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center dark:border-slate-700">
      <h3 className="font-semibold">{title}</h3>
      {message && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{message}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
