// Concept: controlled components. Every input's value comes from the `values` state and
// changes only through onChange: text and number inputs, a select, radio buttons, and a
// textarea. Validation errors are also component state.
import { useRef, useState } from 'react'
import FormField from './FormField.jsx'
import { OPTIMIZER_LABELS } from '../utils/labels.js'
import { emptyRunValues, toRun, validateRun } from '../utils/runForm.js'

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/30 aria-[invalid=true]:border-red-500 dark:border-slate-700 dark:bg-slate-950'

export default function AddRunForm({ models = [], onSubmit, onCancel }) {
  const [values, setValues] = useState(() => emptyRunValues(models[0]?.id))
  const [errors, setErrors] = useState({})
  const formRef = useRef(null)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateRun(values)
    const firstInvalid = Object.keys(nextErrors)[0]

    if (firstInvalid) {
      setErrors(nextErrors)
      // Move keyboard focus to the first field that needs fixing.
      formRef.current.elements.namedItem(firstInvalid)?.focus()
      return
    }
    onSubmit(toRun(values))
  }

  // Shared props that make an input controlled and connect it to its error message.
  const fieldProps = (name) => ({
    id: `run-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `run-${name}-error` : undefined,
    className: inputClass,
  })

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="add-run-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <h3 id="add-run-heading" className="mb-4 font-semibold">
        New run
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FormField id="run-name" label="Run name" error={errors.name}>
          <input type="text" placeholder="resnet50-lr-1e-4" autoComplete="off" {...fieldProps('name')} />
        </FormField>

        <FormField id="run-modelId" label="Model" error={errors.modelId}>
          <select {...fieldProps('modelId')}>
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} ({model.family})
              </option>
            ))}
          </select>
        </FormField>

        <fieldset>
          <legend className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Optimizer</legend>
          <div className="flex gap-4 py-2">
            {Object.entries(OPTIMIZER_LABELS).map(([value, label]) => (
              <label key={value} className="flex items-center gap-1.5 text-sm">
                <input
                  type="radio"
                  name="optimizer"
                  value={value}
                  checked={values.optimizer === value}
                  onChange={handleChange}
                  className="accent-indigo-600"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <FormField id="run-learningRate" label="Learning rate" error={errors.learningRate}>
          <input type="number" step="any" min="0" placeholder="0.001" {...fieldProps('learningRate')} />
        </FormField>

        <FormField id="run-batchSize" label="Batch size" error={errors.batchSize}>
          <input type="number" step="1" min="1" placeholder="32" {...fieldProps('batchSize')} />
        </FormField>

        <FormField id="run-epochs" label="Epochs" error={errors.epochs}>
          <input type="number" step="1" min="1" placeholder="20" {...fieldProps('epochs')} />
        </FormField>

        <FormField id="run-accuracy" label="Accuracy (%)" error={errors.accuracy}>
          <input type="number" step="any" min="0" max="100" placeholder="88.5" {...fieldProps('accuracy')} />
        </FormField>

        <FormField id="run-loss" label="Loss" hint="(optional)" error={errors.loss}>
          <input type="number" step="any" min="0" placeholder="0.31" {...fieldProps('loss')} />
        </FormField>

        <div className="sm:col-span-2 lg:col-span-3">
          <FormField id="run-notes" label="Notes" hint="(optional)">
            <textarea rows={2} placeholder="What did you change, and what happened?" {...fieldProps('notes')} />
          </FormField>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Save run
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
