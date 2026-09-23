# RunBoard

Track, sort, and compare your machine learning training runs, right in the browser.

> This README is a skeleton. Each section is filled in by the PR that builds the related feature, and completed in the final docs PR.

## The problem it solves

When you train a model you try many settings: different learning rates, epochs, and architectures. After a few experiments it is hard to remember which run gave the best result and what changed between runs. RunBoard keeps every run in one place, highlights the best one, and shows what differs between experiments.

## Features

_Coming in later PRs._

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
| Stateless component | `src/components/ErrorFallback.jsx` |

## Babel and webpack

_Added in the final docs PR._

## State management

_Added in the final docs PR._

## Privacy

RunBoard has no backend and no API keys. All data stays in your browser.

## Future improvements

_Added in the final docs PR._
