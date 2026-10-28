// Concept: uncontrolled components with useRef. The hidden file input and download link
// are not driven by React state: React only holds a ref to each DOM element and clicks it
// when needed, and the browser owns their values. Compare this with AddRunForm, where
// every input is controlled.
import { useRef, useState } from 'react'
import { buildExport, exportFileName, matchModels, parseImportedRuns } from '../utils/runsFile.js'
import { apiErrors } from '../api/errors.js'

const buttonClass =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:hover:bg-slate-800'

const STATUS_COLORS = {
  success: 'text-emerald-700 dark:text-emerald-400',
  error: 'text-red-600 dark:text-red-400',
  info: 'text-slate-600 dark:text-slate-400',
}

// The first message in the backend's errors for one run: { "batch_size": ["..."] }.
function firstError(errors) {
  const messages = typeof errors === 'object' && errors !== null ? Object.values(errors).flat() : [errors]
  return String(messages[0] ?? 'refused')
}

// Import needs onImport and the user's own projects: the runs go into the one chosen here.
export default function DataActions({ runs = [], models = [], projects = [], onImport, onClearAll }) {
  const fileInputRef = useRef(null)
  const downloadLinkRef = useRef(null)
  const [status, setStatus] = useState(null)
  const [projectId, setProjectId] = useState(projects[0]?.id ?? '')
  const [importing, setImporting] = useState(false)
  // The chosen project, or the first one if the chosen one is gone.
  const targetId = projects.some((project) => project.id === projectId) ? projectId : (projects[0]?.id ?? '')

  function handleExport() {
    const json = JSON.stringify(buildExport(runs, models), null, 2)
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    const link = downloadLinkRef.current
    link.href = url
    link.download = exportFileName()
    link.click()
    URL.revokeObjectURL(url)
    setStatus({ type: 'success', text: `Exported ${runs.length} runs.` })
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    // Reset so choosing the same file again still fires onChange.
    event.target.value = ''
    if (!file) return

    let parsed
    try {
      parsed = parseImportedRuns(await file.text())
    } catch (error) {
      setStatus({ type: 'error', text: error.message })
      return
    }
    // Three places a run can be skipped: the file (not a run), this server (no such model),
    // and the backend (a rule, like a name already in the project).
    const { matched, unknown } = matchModels(parsed.runs, models)
    if (matched.length === 0) {
      setStatus({ type: 'error', text: 'No runs in that file can be imported here.' })
      return
    }

    setImporting(true)
    setStatus({ type: 'info', text: `Importing ${matched.length} runs…` })
    try {
      const { created, skipped } = await onImport(targetId, matched)
      const reasons = [
        parsed.skipped > 0 && `${parsed.skipped} not valid runs`,
        unknown.length > 0 && `${unknown.length} with a model this server doesn't have`,
        ...skipped.slice(0, 3).map((row) => `"${row.name ?? row.index}": ${firstError(row.errors)}`),
        skipped.length > 3 && `${skipped.length - 3} more refused by the server`,
      ].filter(Boolean)
      setStatus({
        type: created.length > 0 ? 'success' : 'error',
        text: `Imported ${created.length} of ${parsed.runs.length + parsed.skipped} runs.${reasons.length ? ` Skipped: ${reasons.join('; ')}.` : ''}`,
      })
    } catch (error) {
      setStatus({ type: 'error', text: apiErrors(error).form ?? Object.values(apiErrors(error))[0] })
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Each action shows only when the dashboard passes its handler. */}
      {onImport && projects.length > 0 && (
        <span className="flex items-center gap-2">
          <label htmlFor="import-project" className="text-sm whitespace-nowrap text-slate-600 dark:text-slate-400">
            Import into
          </label>
          <select
            id="import-project"
            value={targetId}
            onChange={(event) => setProjectId(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={importing}
            onClick={() => fileInputRef.current.click()}
            className={`${buttonClass} disabled:opacity-60`}
          >
            Import JSON
          </button>
        </span>
      )}
      {runs.length > 0 && (
        <button type="button" onClick={handleExport} className={buttonClass}>
          Export JSON
        </button>
      )}
      {runs.length > 0 && onClearAll && (
        <button type="button" onClick={onClearAll} className={`${buttonClass} text-red-600 dark:text-red-400`}>
          Delete all
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />
      <a ref={downloadLinkRef} className="hidden" aria-hidden="true" tabIndex={-1} />

      <p
        role="status"
        className={`w-full text-sm ${STATUS_COLORS[status?.type] ?? ''}`}
      >
        {status?.text}
      </p>
    </div>
  )
}
