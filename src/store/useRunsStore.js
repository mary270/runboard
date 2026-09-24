// Concept: global state without Redux. A Zustand store holds the runs, and the persist
// middleware saves them to localStorage so they survive a page reload.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useRunsStore = create(
  persist(
    (set, get) => ({
      runs: [],
      hasSeeded: false,

      // Fill the store with the sample runs once, on the very first visit. After that the
      // saved runs win, even if the user has changed or removed the samples.
      seedRuns: (sampleRuns) => {
        if (get().hasSeeded) return
        set({ runs: sampleRuns ?? [], hasSeeded: true })
      },

      addRun: (run) =>
        set((state) => ({
          runs: [
            ...state.runs,
            { ...run, id: crypto.randomUUID(), createdAt: new Date().toISOString().slice(0, 10) },
          ],
        })),

      // Imported runs always get new ids, so importing the same file twice never
      // creates two rows with the same key.
      importRuns: (runs) =>
        set((state) => ({
          runs: [...state.runs, ...runs.map((run) => ({ ...run, id: crypto.randomUUID() }))],
        })),

      deleteRun: (id) => set((state) => ({ runs: state.runs.filter((run) => run.id !== id) })),

      // hasSeeded stays true, so the sample runs do not come back after clearing.
      clearRuns: () => set({ runs: [] }),
    }),
    { name: 'runboard-runs', version: 1 },
  ),
)

export default useRunsStore
