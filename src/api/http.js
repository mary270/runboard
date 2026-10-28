// Concept: one Axios instance for the Django REST API. In development Vite forwards
// /api/ to Django (vite.config.js), so the page and the API are one site to the browser:
// the session cookie Django sets at login goes with every request on its own.
//
// Django refuses a POST without its CSRF token. Axios reads the csrftoken cookie and sends
// it back in the X-CSRFToken header on every same-site request, so nothing else does.
import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1/',
  timeout: 15000,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
})

// A 401 means the session is gone (logged out in another tab, or expired). The
// AuthProvider registers what to do then: show the login page.
let handleUnauthorized = null

export function setUnauthorizedHandler(handler) {
  handleUnauthorized = handler
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && handleUnauthorized) handleUnauthorized()
    return Promise.reject(error)
  },
)

export default api
