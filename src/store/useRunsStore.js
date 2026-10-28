// Concept: global state without Redux. A Zustand store holds the runs and the projects, so
// the table, the charts, the compare panel, the stat cards, and the forms all read the same
// lists.
//
// The runs now live in the Django backend. The store keeps the copy this page shows: it is
// filled by useAppData, and each action changes the backend first and the copy only when
// that worked. A failed request throws, so the component that called it can show why.
import { create } from 'zustand'
import * as runsApi from '../api/runs.js'

const useRunsStore = create((set) => ({
  runs: [],
  projects: [],

  setRuns: (runs) => set({ runs }),
  setProjects: (projects) => set({ projects }),

  addProject: async (name, dataset) => {
    const saved = await runsApi.createProject(name, dataset)
    set((state) => ({ projects: [...state.projects, saved] }))
    return saved
  },

  addRun: async (run) => {
    const saved = await runsApi.createRun(run)
    set((state) => ({ runs: [...state.runs, saved] }))
    return saved
  },

  // Returns the backend's answer, so the caller can say what was imported and skipped.
  importRuns: async (projectId, runs) => {
    const result = await runsApi.importRuns(projectId, runs)
    set((state) => ({ runs: [...state.runs, ...result.created] }))
    return result
  },

  deleteRun: async (id) => {
    await runsApi.deleteRun(id)
    set((state) => ({ runs: state.runs.filter((run) => run.id !== id) }))
  },

  // Deletes the given runs one by one. The ones deleted stay deleted if a later one fails.
  deleteRuns: async (ids) => {
    for (const id of ids) {
      await runsApi.deleteRun(id)
      set((state) => ({ runs: state.runs.filter((run) => run.id !== id) }))
    }
  },
}))

export default useRunsStore
