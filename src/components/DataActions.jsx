// Concept: uncontrolled components with useRef. The hidden file input and download link
// are not driven by React state: React only holds a ref to each DOM element and clicks it
// when needed, and the browser owns their values. Compare this with AddRunForm, where
// every input is controlled.
import { useRef, useState } from 'react'
import { buildExport, exportFileName, parseImportedRuns } from '../utils/runsFile.js'

const buttonClass =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:hover:bg-slate-800'

export default function DataActions({ runs = [], onImport, onClearAll }) {
  const fileInputRef = useRef(null)
  const downloadLinkRef = useRef(null)
  const [status, setStatus] = useState(null)

  function handleExport() {
    const json = JSON.stringify(buildExport(runs), null, 2)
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

    try {
      const { runs: imported, skipped } = parseImportedRuns(await file.text())
      if (imported.length === 0) {
        setStatus({ type: 'error', text: 'No valid runs found in that file.' })
        return
      }
      onImport(imported)
      const skippedText = skipped > 0 ? ` Skipped ${skipped} invalid ${skipped === 1 ? 'entry' : 'entries'}.` : ''
      setStatus({ type: 'success', text: `Imported ${imported.length} runs.${skippedText}` })
    } catch (error) {
      setStatus({ type: 'error', text: error.message })
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Each action shows only when the dashboard passes its handler. */}
      {onImport && (
        <button type="button" onClick={() => fileInputRef.current.click()} className={buttonClass}>
          Import JSON
        </button>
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
        className={`w-full text-sm ${status?.type === 'error' ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}
      >
        {status?.text}
      </p>
    </div>
  )
}
