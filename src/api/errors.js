// Turns a failed API request into messages a form can show.
//
// Django REST Framework answers a 400 with one list of messages per field, plus
// "non_field_errors" for the form as a whole: { "username": ["This field is required."] }.
// The rate limits answer 429 with { "error": "..." }, and other refusals with { "detail": "..." }.

export const NETWORK_ERROR = 'Cannot reach the server. Check that the backend is running and try again.'

export function apiErrors(error) {
  const response = error?.response
  if (!response) return { form: NETWORK_ERROR }

  const data = response.data ?? {}
  if (response.status === 400 && typeof data === 'object') {
    const errors = {}
    for (const [field, messages] of Object.entries(data)) {
      const message = Array.isArray(messages) ? messages[0] : String(messages)
      errors[field === 'non_field_errors' || field === 'detail' ? 'form' : field] = message
    }
    return errors
  }
  return { form: data.error || data.detail || `Something went wrong (error ${response.status}).` }
}
