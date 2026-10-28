// A small controlled form for a new project: a name and a dataset. A run always belongs to
// a project, so someone who just signed up makes one here before adding runs.
import { useState } from 'react'
import FormField from './FormField.jsx'
import { apiErrors } from '../api/errors.js'
import { inputClass, primaryButtonClass, secondaryButtonClass } from '../utils/formStyles.js'

export default function NewProjectForm({ datasets = [], onSubmit, onCancel }) {
  const [values, setValues] = useState({ name: '', dataset: datasets[0]?.slug ?? '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function fieldProps(name) {
    return {
      id: `project-${name}`,
      name,
      value: values[name],
      onChange: (event) => {
        setValues((current) => ({ ...current, [name]: event.target.value }))
        setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
      },
      'aria-invalid': errors[name] ? 'true' : undefined,
      'aria-describedby': errors[name] ? `project-${name}-error` : undefined,
      className: inputClass,
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (values.name.trim() === '') {
      setErrors({ name: 'Enter a project name.' })
      return
    }
    setSaving(true)
    try {
      await onSubmit(values.name.trim(), values.dataset)
    } catch (error) {
      setErrors(apiErrors(error))
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="new-project-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <h3 id="new-project-heading" className="mb-1 font-semibold">
        New project
      </h3>
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">A project groups your runs on one dataset.</p>

      {errors.form && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {errors.form}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField id="project-name" label="Project name" error={errors.name}>
          <input type="text" placeholder="Digits baseline" autoComplete="off" {...fieldProps('name')} />
        </FormField>
        <FormField id="project-dataset" label="Dataset" error={errors.dataset}>
          <select {...fieldProps('dataset')}>
            {datasets.map((dataset) => (
              <option key={dataset.slug} value={dataset.slug}>
                {dataset.name} ({dataset.samples} samples)
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={saving} className={primaryButtonClass}>
          {saving ? 'Creating…' : 'Create project'}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  )
}
