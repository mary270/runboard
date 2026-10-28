import { apiErrors, NETWORK_ERROR } from './errors.js'

const failed = (status, data) => ({ response: { status, data } })

describe('apiErrors', () => {
  it('takes the first message of each field from a 400', () => {
    const errors = apiErrors(
      failed(400, { username: ['A user with that username already exists.'], password2: ['Too short.', 'Too common.'] }),
    )

    expect(errors).toEqual({ username: 'A user with that username already exists.', password2: 'Too short.' })
  })

  it('puts errors about the whole form under "form"', () => {
    const errors = apiErrors(failed(400, { non_field_errors: ['Please enter a correct username and password.'] }))

    expect(errors).toEqual({ form: 'Please enter a correct username and password.' })
  })

  it('shows the rate limit message from a 429', () => {
    expect(apiErrors(failed(429, { error: 'Too many requests. Try again in 60 seconds.' }))).toEqual({
      form: 'Too many requests. Try again in 60 seconds.',
    })
  })

  it('shows the detail of other refusals, like a missing CSRF token', () => {
    expect(apiErrors(failed(403, { detail: 'CSRF Failed: CSRF token missing.' })).form).toMatch(/CSRF/)
  })

  it('says the server cannot be reached when there is no response', () => {
    expect(apiErrors(new Error('Network Error'))).toEqual({ form: NETWORK_ERROR })
  })

  it('still says something useful for an answer with no message', () => {
    expect(apiErrors(failed(500, '<html>Server Error</html>')).form).toBe('Something went wrong (error 500).')
  })
})
