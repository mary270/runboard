// Concept: Ajax requests with Axios. One shared instance so every request uses the
// same base URL and timeout.
import axios from 'axios'

const client = axios.create({
  baseURL: `${import.meta.env.BASE_URL}data/`,
  timeout: 10000,
})

export default client
