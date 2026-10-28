// Pure helpers for the add-run form: the empty form values, validation, and converting
// the form's string values into a run object.

export function emptyRunValues(defaultModelId = '', defaultProjectId = '') {
  return {
    name: '',
    projectId: defaultProjectId,
    modelId: defaultModelId,
    optimizer: 'adam',
    learningRate: '',
    batchSize: '',
    epochs: '',
    accuracy: '',
    loss: '',
    notes: '',
  }
}

const isBlank = (value) => String(value ?? '').trim() === ''
const isPositiveInteger = (value) => Number.isInteger(Number(value)) && Number(value) >= 1

// Returns an object of field name → error message. An empty object means the values are valid.
export function validateRun(values) {
  const errors = {}
  const number = (key) => Number(values[key])

  if (isBlank(values.name)) errors.name = 'Enter a run name.'
  if (isBlank(values.projectId)) errors.projectId = 'Choose a project.'
  if (isBlank(values.modelId)) errors.modelId = 'Choose a model.'

  // The same range as the backend's rule, so the form says so before saving.
  if (isBlank(values.learningRate) || !(number('learningRate') > 0 && number('learningRate') <= 1)) {
    errors.learningRate = 'Enter a learning rate above 0 and at most 1.'
  }
  if (isBlank(values.batchSize) || !isPositiveInteger(values.batchSize)) {
    errors.batchSize = 'Enter a whole number of at least 1.'
  }
  if (isBlank(values.epochs) || !isPositiveInteger(values.epochs)) {
    errors.epochs = 'Enter a whole number of at least 1.'
  }
  if (isBlank(values.accuracy) || !(number('accuracy') >= 0 && number('accuracy') <= 100)) {
    errors.accuracy = 'Enter an accuracy between 0 and 100.'
  }
  if (!isBlank(values.loss) && !(number('loss') >= 0)) {
    errors.loss = 'Loss must be 0 or more, or left empty.'
  }

  return errors
}

// Optional fields that are left empty become null, so they are stored the same way as
// the sample runs and render as a dash in the table.
export function toRun(values) {
  return {
    name: values.name.trim(),
    projectId: values.projectId,
    modelId: values.modelId,
    optimizer: values.optimizer,
    learningRate: Number(values.learningRate),
    batchSize: Number(values.batchSize),
    epochs: Number(values.epochs),
    accuracy: Number(values.accuracy),
    loss: isBlank(values.loss) ? null : Number(values.loss),
    notes: isBlank(values.notes) ? null : values.notes.trim(),
  }
}
