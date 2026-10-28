// The login endpoints of the backend (/api/v1/auth/). Django answers in snake_case;
// toUser() turns the answer into the camelCase the rest of the app uses.
import api from './http.js'

export function toUser(data) {
  return {
    id: data.id,
    username: data.username,
    displayName: data.display_name || data.username,
    role: data.role,
    permissions: {
      addProject: data.permissions.add_project,
      addRun: data.permissions.add_run,
      changeRun: data.permissions.change_run,
      deleteRun: data.permissions.delete_run,
      viewAllRuns: data.permissions.view_all_runs,
    },
  }
}

// Sets the csrftoken cookie, so the first POST (the login) can send it back.
export const fetchCsrfToken = () => api.get('auth/csrf/')

export const fetchCurrentUser = () => api.get('auth/me/').then((response) => toUser(response.data))

export const logIn = (username, password) =>
  api.post('auth/login/', { username, password }).then((response) => toUser(response.data.user))

export const signUp = (username, password1, password2) =>
  api
    .post('auth/signup/', { username, password1, password2 })
    .then((response) => toUser(response.data.user))

export const logOut = () => api.post('auth/logout/')
