// Reads and updates the theme through context, with no props passed down from App.
import { THEME_OPTIONS, useTheme } from '../context/ThemeContext.js'

const LABELS = { system: 'System', light: 'Light', dark: 'Dark' }

export default function ThemeToggle() {
  const { preference, setPreference } = useTheme()

  return (
    <div role="group" aria-label="Color theme" className="flex rounded-lg border border-slate-300 p-0.5 text-xs dark:border-slate-700">
      {THEME_OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={preference === option}
          onClick={() => setPreference(option)}
          className="rounded-md px-2 py-1 focus-visible:outline-2 focus-visible:outline-indigo-600 aria-pressed:bg-slate-200 aria-pressed:font-medium dark:aria-pressed:bg-slate-700"
        >
          {LABELS[option]}
        </button>
      ))}
    </div>
  )
}
