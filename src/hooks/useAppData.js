// Concept: custom hook + useEffect for data loading. Loads the runs, the models, the
// projects, and the datasets from the backend in parallel with Promise.all, and cancels
// the requests with AbortController when the component unmounts or a new attempt starts.
import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { fetchDatasets, fetchModels, fetchProjects, fetchRuns } from '../api/runs.js'

const LOADING = { status: 'loading', data: null, error: null }

export default function useAppData() {
  const [state, setState] = useState(LOADING)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    Promise.all([
      fetchModels({ signal }),
      fetchProjects({ signal }),
      fetchRuns({ signal }),
      fetchDatasets({ signal }),
    ])
      .then(([models, projects, runs, datasets]) => {
        setState({ status: 'success', data: { models, projects, runs, datasets }, error: null })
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
