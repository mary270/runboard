// Concept: custom hook + useEffect for data loading. Loads both data files in parallel
// with Promise.all and cancels the requests with AbortController when the component
// unmounts or a new attempt starts.
import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import client from '../api/client.js'

const LOADING = { status: 'loading', data: null, error: null }

// Dev servers and SPA hosts answer a missing file with index.html and a 200 status,
// so a successful response is not enough; the body must be the JSON array we expect.
function expectArray(response) {
  if (!Array.isArray(response.data)) {
    throw new Error(`Unexpected response for ${response.config?.url ?? 'data file'}`)
  }
  return response.data
}

export default function useAppData() {
  const [state, setState] = useState(LOADING)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    Promise.all([
      client.get('models.json', { signal }),
      client.get('sample-runs.json', { signal }),
    ])
      .then(([modelsRes, runsRes]) => {
        setState({
          status: 'success',
          data: { models: expectArray(modelsRes), sampleRuns: expectArray(runsRes) },
          error: null,
        })
      })
      .catch((error) => {
        if (axios.isCancel(error)) return
        setState({ status: 'error', data: null, error })
      })

    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState(LOADING)
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, retry }
}
