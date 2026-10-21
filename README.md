# RunBoard

Track, sort, and compare your machine learning training runs, right in the browser.

> This README is a skeleton. Each section is filled in by the PR that builds the related feature, and completed in the final docs PR.

## The problem it solves

When you train a model you try many settings: different learning rates, epochs, and architectures. After a few experiments it is hard to remember which run gave the best result and what changed between runs. RunBoard keeps every run in one place, highlights the best one, and shows what differs between experiments.

## Features

- Runs table with model, optimizer, learning rate, batch size, epochs, accuracy, and loss
- Best run highlighted automatically, with summary cards (total runs, best accuracy, best run)
- Runs saved in your browser, so they survive a page reload
- Sample runs on your first visit so the app is never empty
- Add-run form with validation: clear error messages next to each field, and focus moves to the first field to fix
- Sort by any numeric column or run name (click a header to flip direction), search names and notes, and filter by model
- Compare 2 or more runs side by side: settings that differ are highlighted and the best accuracy and loss are marked
- Charts view: accuracy by run, and accuracy vs learning rate on a log scale (plain SVG, no chart library, loaded only when opened)
- Export your runs to a JSON file and import them back (invalid entries are skipped and counted)
- Delete one run or all runs, with a confirmation dialog (Escape to close, focus kept inside the dialog)
- Light, dark, or system theme, remembered between visits, and a layout that works from phone to desktop

_More features are added in later PRs._

## Screenshots

_Added with each PR._

## Tech stack

| Tool | Why |
|---|---|
| React | Component-based UI library, the focus of this project |
| Vite | Fast dev server and production bundler with zero manual Babel or webpack config |
| Tailwind CSS | Utility classes keep styling next to the markup, with built-in dark mode |
| ESLint | Catches bugs and enforces the Rules of Hooks |
| Vitest + React Testing Library | Fast tests that run in the same Vite pipeline and test components the way users use them |

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm

### Install and run

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (usually http://localhost:5173).

### Other scripts

| Command | What it does |
|---|---|
| `npm run build` | Creates an optimized production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs all tests once |
| `npm run test:watch` | Runs tests in watch mode |

## Folder structure

```
src/
  api/          Shared Axios client for loading data files
  components/   Small, reusable UI components
  context/      React Context providers (theme)
  hooks/        Custom React hooks
  store/        Zustand store for app-wide state
  utils/        Pure helper functions (easy to unit test)
  test/         Test setup
public/
  data/         JSON data files loaded at runtime
```

## React concepts used

_A full table mapping each concept to its files is added in the final docs PR._

| Concept | Where |
|---|---|
| Class component props handling (`this.props`, `static defaultProps`, error boundary lifecycle) | `src/components/ErrorBoundary.jsx` |
| Stateless components | `src/components/ErrorFallback.jsx`, `LoadingState.jsx`, `ErrorState.jsx` |
| Ajax requests with Axios (shared instance) | `src/api/client.js` |
| Custom hook, `useEffect`, `Promise.all`, `AbortController` | `src/hooks/useAppData.js` |
| Global state without Redux (Zustand + `persist` to localStorage) | `src/store/useRunsStore.js` |
| Building lists with `map` and stable keys (`run.id`, never the index) | `src/components/RunsTable.jsx` |
| Handling null props (`??`, optional chaining, default values, `EmptyState`) | `src/components/RunRow.jsx`, `RunsTable.jsx`, `RunsDashboard.jsx` |
| `children` prop | `src/components/EmptyState.jsx` |
| `useMemo` | `src/components/RunsDashboard.jsx` (best run), `RunsTable.jsx` (model name lookup) |
| Pure, unit-tested helpers | `src/utils/findBestRun.js`, `runForm.js`, `runsView.js`, `compareRuns.js` |
| Nested lists with keys (fields × runs), null-safe comparison | `src/components/ComparePanel.jsx`, `src/utils/compareRuns.js` |
| Code splitting (`React.lazy` + `Suspense`, wrapped in `ErrorBoundary`) | `src/components/RunsDashboard.jsx`, `ChartsView.jsx` |
| Uncontrolled components with `useRef` (hidden file input and download link) | `src/components/DataActions.jsx` |
| Portals (`createPortal`), focus management, Escape to close | `src/components/ConfirmDialog.jsx` |
| Context API (theme), contrasted with Zustand for the runs | `src/context/ThemeContext.js`, `ThemeProvider.jsx`, `src/components/ThemeToggle.jsx` |
| Controlled components (text, number, select, radio, textarea) | `src/components/AddRunForm.jsx` |
| Component state (`useState` for form values, validation errors, form open or closed) | `src/components/AddRunForm.jsx`, `RunsDashboard.jsx` |
| `useRef` (focus the first invalid field) | `src/components/AddRunForm.jsx` |
| Component test for form validation | `src/components/AddRunForm.test.jsx` |
| `useReducer` (search, model filter, sort, reset as named actions) | `src/utils/runsView.js`, `src/components/RunsDashboard.jsx` |
| Performance: `React.memo`, `useCallback`, `useMemo` | `src/components/RunRow.jsx`, `RunsDashboard.jsx` |

## Data files

Loaded at runtime from `public/data/` with Axios:

| File | Contents |
|---|---|
| `models.json` | Model architectures you can pick for a run (`id`, `name`, `family`) |
| `sample-runs.json` | Example training runs so the app has data on first visit. Some fields are `null` on purpose to show null-safe rendering |

If loading fails, the app shows an error message with a Retry button. Leaving the page cancels any pending request.

## Babel and webpack

_Added in the final docs PR._

## State management

_Added in the final docs PR._

## Privacy

RunBoard has no backend and no API keys. The only requests it makes are for its own data files in `public/data/`. All data stays in your browser.

## Future improvements

_Added in the final docs PR._
