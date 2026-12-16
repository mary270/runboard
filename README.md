# RunBoard

A small React app for keeping track of machine learning training runs, finding the best one, and seeing what changed between experiments.

**Live demo:** https://runboard-demo.netlify.app

The demo is the frontend-only version (PR #20, commit `f957f47`): it starts with sample runs and saves everything in your browser, with no account. This `main` branch is the newer version that logs in to the [Django backend](https://github.com/mary270/runboard-backend) and keeps runs there, so it needs the backend running (see below).

## The problem

When I train a model I end up trying a lot of settings: different learning rates, batch sizes, epochs, and architectures. After a few days I usually can't remember which run gave the best accuracy or what I changed between two runs. Usually the answer is buried in old notebook outputs.

Tools like Weights & Biases solve this, but they need an account and have to be wired into your training code. I wanted something simpler: open a page, log the run, and see the best one straight away. RunBoard does that, and everything stays in the browser.

## Features

- Log in, sign up, and log out with your RunBoard account (the [Django backend](https://github.com/mary270/runboard-backend)). Your name and role show in the header
- Roles: a Researcher adds and deletes their own runs and projects. A Reviewer sees everyone's runs, with an Owner column, and gets no Add, New project, or Delete buttons. The backend enforces the same rules; the buttons just follow them
- Create a project (a name and a dataset) from the app, so a new account can add its first run straight away
- Runs table with model, optimizer, learning rate, batch size, epochs, accuracy, and loss
- The best run is highlighted automatically, with summary cards for total runs, best accuracy, and best run
- Add a run through a form with validation. Errors show under each field and focus jumps to the first one to fix
- Sort by clicking a column header, search run names and notes, and filter by model
- Tick 2 or more runs to compare them side by side. Settings that differ are highlighted and the best accuracy and loss are marked
- Charts: accuracy for each run, and accuracy against learning rate on a log scale
- Export runs to a JSON file, and import a file into one of your projects. The file names each run's model ("MLP 64") rather than its database id, so it works on another account or server. The backend checks every imported run like a new one and the app says which were skipped and why (an unknown model, a name already in the project, a batch size bigger than the dataset)
- Delete one run or all your runs, with a confirmation dialog
- Light, dark, or system theme
- Works on phone and desktop
- Your runs, models, and projects come from the backend, so they are the same on every device. Adding or deleting a run saves it there, and the backend's own checks (a name used twice in a project, a batch size bigger than the dataset) show next to the field

## Screenshots

**Runs table with the best run highlighted**

<img width="1910" alt="Runs table" src="https://github.com/user-attachments/assets/5f9021c6-2c19-4685-a256-6f88de3dd1be" />

**Add-run form with validation**

<img width="1910" alt="Add run form" src="https://github.com/user-attachments/assets/1c43387b-2723-48cb-80f8-f8ff1583f9dd" />

**Comparing runs**

<img width="752" alt="Compare runs" src="https://github.com/user-attachments/assets/93a2602d-bb12-4f9f-b08f-ead1508502de" />

**Charts**

<img width="1277" alt="Charts view" src="https://github.com/user-attachments/assets/6be851d5-284b-4c5b-9095-2df9d7dbb8cf" />

**Delete confirmation dialog**

<img width="1152" alt="Confirm dialog" src="https://github.com/user-attachments/assets/f44d8b46-82ba-4615-83ae-4fc96dff4c15" />

**Light mode**

<img width="1202" alt="Light mode" src="https://github.com/user-attachments/assets/d1403ce1-cf45-4554-8863-21d6f3f7652e" />

## Tech stack

| Tool | Why I used it |
|---|---|
| React 19 | The main thing I wanted to practise. Components, hooks, and one-way data flow fit this kind of UI well |
| Vite | Starts in under a second and needs no Babel or webpack config (more on that below) |
| Tailwind CSS 4 | Styles live next to the markup, so each component is self-contained. Dark mode is built in |
| Zustand | Global state for the runs with very little code. It holds the page's copy of the runs from the backend |
| Axios | Loads the JSON data files. One shared instance keeps the base URL and timeout in one place, and it supports `AbortController` |
| ESLint | Catches mistakes early, especially breaking the Rules of Hooks. A GitHub Actions check runs lint, tests, and the build on every pull request |
| Vitest + React Testing Library | Vitest uses the same Vite setup so there's nothing extra to configure. Testing Library makes me test what the user sees instead of component internals |

I drew the charts with plain SVG instead of adding a chart library. There are only two charts, and it kept the bundle small.

## Getting started

You need **Node.js 20.19 or newer** and npm.

```bash
git clone https://github.com/mary270/runboard.git
cd runboard
npm install
npm run dev
```

Then open the link shown in the terminal (usually http://localhost:5173).

**The backend.** Logging in needs the [RunBoard backend](https://github.com/mary270/runboard-backend) running on port 8000 (`python manage.py runserver`, see its README). The dev server forwards every `/api/` request to it (`server.proxy` in `vite.config.js`), so the page and the API are one site to the browser: Django's session cookie is sent with every request, and its CSRF check passes, with no CORS setup. Without the backend, the app says it can't reach RunBoard and offers Retry.

One thing I learned while wiring this up: the proxy must keep the browser's `Host` header (`changeOrigin: false`). Vite's shorthand, `'/api': 'http://127.0.0.1:8000'`, rewrites it, and Django then refuses every login with "CSRF Failed: Origin checking failed", because the page's `Origin` no longer matches the host Django sees.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server |
| `npm run build` | Builds the production version into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs all unit tests once |
| `npm run test:e2e` | Runs the end-to-end test in a real browser, with the backend (see below) |
| `npm run test:watch` | Runs tests in watch mode |

One thing I ran into on Windows: if the page shows "Couldn't load data" or loses its styles right after switching git branches, stop `npm run dev` and start it again. Vite's file watcher sometimes misses files that git deletes and recreates.

## End-to-end test

`e2e/runboard.spec.js` checks the whole app in a real browser (Chromium, with Playwright): React, the Vite proxy, Django, and a real database together. A new user signs up, creates a project, has a run with a too-big batch size refused by the backend's own rule, saves a fixed run, sees it again after a reload, and logs out.

It needs the backend cloned next to this repo (`../runboard-backend`, with its `.venv` set up), or its folder in `BACKEND_DIR`. Then, once:

```bash
npx playwright install chromium
```

and each time:

```bash
npm run test:e2e
```

Playwright starts both servers itself, on their own ports (Django on 8001, Vite on 5175), so it never uses the dev servers you may have running. The backend gets its own SQLite file (`DJANGO_DB_PATH`), emptied and loaded with a small fixture (`e2e/catalog.json`: one dataset and two models) on every run, so your `db.sqlite3` is never touched.

**In CI.** The `e2e` job in `.github/workflows/ci.yml` checks out the backend too. Both repos are private, so it needs a token that can read the backend:

1. On GitHub: Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Repository access: only `mary270/runboard-backend`. Permissions: Contents, read-only.
2. In this repo: Settings → Secrets and variables → Actions → New repository secret, named `BACKEND_REPO_TOKEN`, with the token.
3. Optional: a repository variable `BACKEND_REF` to test against a backend branch instead of `main`.

Without the secret the job prints a notice and passes, so pull requests are never blocked by it.

Two things I learned setting it up:

- Playwright's `webServer.env` replaces the whole environment instead of adding to it. On Windows, Python then has no `SYSTEMROOT` and can't make the random salt for a password, so every sign-up failed with a 500. The config passes `process.env` on.
- Playwright loads its config again in every worker. Deleting the database file at the top of the config deleted it under the running server ("no such table"), so the server's own start command resets it (`migrate`, then `flush`) instead.

## Folder structure

```
e2e/             The Playwright end-to-end test and its fixture (catalog.json)
src/
  api/           The Django API: the Axios instance (http.js), login calls (auth.js), runs,
                 models, and projects (runs.js), and API errors as form messages (errors.js)
  components/    UI components, one job each
  context/       Theme and login (AuthProvider) contexts and providers
  hooks/         Custom hooks (useAppData)
  store/         Zustand store for the runs
  utils/         Pure helper functions, each with its own tests
  test/          Test setup
```

I kept the logic (sorting, filtering, validation, comparing, chart maths) in `src/utils` as plain functions. That way the components mostly just render, and the tricky parts are easy to unit test without rendering anything.

## React concepts used

### A quick intro to React

React is a JavaScript library for building user interfaces out of **components**. A component is just a function that takes some data (props) and returns what should appear on screen, written in **JSX**, which looks like HTML inside JavaScript.

Data flows **one way**, from parent to child through props. When a component's **state** changes (for example, the user types into a field), React calls the component again, works out what changed, and updates only those parts of the page. So I never touch the DOM by hand. I describe what the UI should look like for the current state and React keeps the page in sync.

Each key file in `src` starts with a short comment naming the concept it shows.

### Where each concept is used

| Concept | Where I used it |
|---|---|
| Component state (`useState`) | `AddRunForm.jsx` (form values, validation errors), `RunsDashboard.jsx` (form open, selected runs, table or charts), `DataActions.jsx` (status message) |
| Stateless components | `StatCard.jsx`, `EmptyState.jsx`, `LoadingState.jsx`, `ErrorState.jsx`, `ErrorFallback.jsx`, `RunRow.jsx`, `FormField.jsx` |
| Controlled components | `AddRunForm.jsx` (text, number, select, radio, textarea), `RunsToolbar.jsx` (search and model filter), row checkboxes in `RunRow.jsx` |
| Uncontrolled components (`useRef`) | `DataActions.jsx`: the hidden file input and the hidden download link |
| Hooks | `useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`, `useReducer`, `useContext` across the app. Custom hooks: `useAppData` and `useTheme` |
| Props and `children` | Data and handlers go from `RunsDashboard` down to the table, toolbar, form, and dialog. `EmptyState`, `FormField`, `ThemeProvider`, and `ChartCard` render `children` |
| Class vs function components | `ErrorBoundary.jsx` is a class. Everything else is a function component |
| Lists with `map` | Table rows and headers, form options, compare table (fields × runs), chart bars and points, theme buttons |
| List keys | Every list uses a stable id (`run.id`, `model.id`, a field key). Never the array index |
| Handling null props | Missing loss or notes show as "—", default parameter values everywhere, `?.` and `??`, `EmptyState` when a list is empty, and imported files with missing fields |
| Ajax with Axios | `src/api/http.js`: the Django API instance, which sends the CSRF token from the `csrftoken` cookie in the `X-CSRFToken` header, and an interceptor that sends you back to the login page on a 401. `src/api/runs.js` and `src/hooks/useAppData.js`: the models, projects, and runs load in parallel with `Promise.all`, following the API's pages,, with loading, error, and Retry states, and `AbortController` cancels the requests on unmount |
| `useReducer` | `src/utils/runsView.js`: search, model filter, sort, and reset are actions on one reducer |
| Context API | `src/context/`: the theme, used by `ThemeToggle.jsx` without passing props, and the login (`AuthProvider`), used by `App.jsx`, `LoginPage.jsx`, `UserMenu.jsx`, and `RunsDashboard.jsx` (which buttons the user's role allows) |
| Global state without Redux | `src/store/useRunsStore.js` (Zustand). Its actions save to the backend first and change the list only when that worked |
| Performance | `React.memo` on `RunRow`, `useCallback` for handlers passed to rows, `useMemo` for the filtered and sorted list |
| Code splitting | `RunsDashboard.jsx` loads `ChartsView.jsx` with `React.lazy` and `Suspense`. It is built as a separate file and only downloaded when you open Charts |
| Portals | `ConfirmDialog.jsx` renders into `document.body` with `createPortal`. Focus moves into it, Tab stays inside, and Escape closes it |
| Testing | 13 test files with Vitest and React Testing Library, including the form validation component test in `AddRunForm.test.jsx` |

### Class vs function components: handling props

Most of the app uses function components. They get props as a normal function argument, so I destructure them and set defaults right there:

```jsx
// StatCard.jsx
export default function StatCard({ label, value = '—', className = '' }) {
  return <p>{label}: {value}</p>
}
```

`ErrorBoundary` has to be a class, because catching render errors needs `getDerivedStateFromError` and `componentDidCatch`, and there are no hook versions of those yet. A class reads its props from `this.props`, and the defaults go in `static defaultProps`:

```jsx
// ErrorBoundary.jsx
export default class ErrorBoundary extends Component {
  static defaultProps = { fallback: <ErrorFallback /> }
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}
```

Same idea in both: the parent passes props down and the child only reads them. The difference is where they live (a function argument vs `this.props`) and how defaults are set.

### Controlled vs uncontrolled inputs

In a **controlled** input, React state owns the value. The input always shows what's in state, and every keystroke goes through `onChange`. That's how the add-run form works, and it's what makes validation and clearing errors on edit easy:

```jsx
// AddRunForm.jsx
const [values, setValues] = useState(emptyRunValues())

<input name="name" value={values.name} onChange={handleChange} />
```

In an **uncontrolled** input, the browser owns the value and React just keeps a ref to the element. I used this for the hidden file picker for import. React never needs to know its value. It only needs to open it and read the chosen file once:

```jsx
// DataActions.jsx
const fileInputRef = useRef(null)

<button onClick={() => fileInputRef.current.click()}>Import JSON</button>
<input ref={fileInputRef} type="file" onChange={handleFileChange} className="hidden" />
```

Rule of thumb I followed: controlled when the UI has to react to the value while the user types, uncontrolled when I only need the value (or the element) at one moment.

### Why list keys matter

React uses the `key` to match each item in a list between renders. If I used the array index as the key:

```jsx
{runs.map((run, index) => <RunRow key={index} run={run} />)}  // don't do this
```

then sorting or deleting would change which index each run has. React would think "row 0" is still the same row and reuse it for a different run. Anything React keeps for that row, like keyboard focus on its delete button or a half-typed value in an input, would stay at the position instead of following the run. If I tabbed to the delete button of `vit-high-lr` and then sorted, focus would end up on the delete button of whichever run moved into that spot. It also breaks `React.memo`, because every row's props change when the order changes.

With a stable id, each row stays attached to its run however the list changes:

```jsx
{runs.map((run) => <RunRow key={run.id} run={run} />)}
```

That's also why imported runs get a new id. Importing the same file twice would otherwise create duplicate keys.

### A note on memoization

I used `React.memo`, `useCallback`, and `useMemo` around the table because every keystroke in the search box re-renders the dashboard, and the table can grow to hundreds of rows. Memoization lets rows whose props didn't change skip rendering. For small components like `StatCard` I didn't bother. Memoizing cheap components costs more (extra comparisons and harder-to-read code) than it saves.

## Babel and webpack

Browsers don't understand JSX, and older ones don't support all modern JavaScript. **Babel** is a compiler that turns JSX and new syntax into plain JavaScript that browsers can run. **webpack** is a bundler: it follows all the `import` statements, and combines the modules, CSS, and images into a few optimized files for production.

For years a React project meant configuring both yourself (or hiding them behind Create React App). This project uses **Vite** instead:

- In development, Vite serves the source files as native ES modules. The browser loads only the files it needs, so the server starts almost instantly and changes show up right away.
- For production, Vite bundles everything with a fast bundler (Rolldown in Vite 8), including code splitting like the separate `ChartsView` chunk.
- JSX is handled by `@vitejs/plugin-react`, so there's no Babel config to write.

So Babel and webpack's jobs still get done. I just don't have to configure them.

## State management today

Classic Redux (hand-written action types, reducers, and a lot of boilerplate) is rarely the first choice for new apps now. Most teams split state by where it comes from:

- **Server data** (things fetched from an API): **TanStack Query** handles caching, refetching, loading and error states, and retries. Putting server data into Redux meant rewriting all of that by hand.
- **Client state** (UI and app data that lives in the browser): **Zustand** for shared state, or plain **Context** for small settings that rarely change.
- **Large existing Redux apps**: **Redux Toolkit**, which removes most of the old boilerplate and is the official way to write Redux today.

At first RunBoard had no server, and its runs were client state in **Zustand** with the `persist` middleware (localStorage). Now the runs come from the Django backend, so they are server data. I kept Zustand as the page's copy of that data: `useAppData` loads it, and the store's actions call the API and update the list only when the backend accepted the change. With more server data (caching, refetching after a change elsewhere), **TanStack Query** would be the next step.

For the theme I used **Context** on purpose, to compare the two. The theme is one small value that almost never changes, so Context is enough. Using it for the runs would re-render every consumer on every change, which is exactly what Zustand avoids.

## Privacy

Your runs are stored by the RunBoard backend, under your account. You only see your own runs, unless your role is Reviewer or Admin. The app sends nothing anywhere else, and keeps no API keys: it logs in with Django's session cookie. Only the theme choice is kept in the browser.

## Future improvements

- A Python helper that logs runs straight from a training script, like `runboard.log(accuracy=91.4)`
- Per-epoch loss and accuracy curves, not just the final numbers
- Export charts and comparisons as images or a PDF report
- Tags and projects, to group runs from different experiments

## How I built it

I built RunBoard one feature at a time, with one pull request each. The PRs are stacked: each one targets the branch of the PR before it, so every PR only shows its own changes. Review and merge them in this order:

1. [Project setup, ErrorBoundary, README skeleton](https://github.com/mary270/runboard/pull/1) (merged, base setup)
2. [Lint, test, and build on every PR](https://github.com/mary270/runboard/pull/11)
3. [Loading data with Axios](https://github.com/mary270/runboard/pull/12)
4. [Runs table, Zustand store, best run](https://github.com/mary270/runboard/pull/13)
5. [Add-run form with validation](https://github.com/mary270/runboard/pull/14)
6. [Sorting, search, and filter with useReducer](https://github.com/mary270/runboard/pull/15)
7. [Comparing runs](https://github.com/mary270/runboard/pull/16)
8. [Lazy-loaded charts](https://github.com/mary270/runboard/pull/17)
9. [Export, import, and delete with a portal dialog](https://github.com/mary270/runboard/pull/18)
10. [Theme toggle with Context](https://github.com/mary270/runboard/pull/19)
11. [Final README](https://github.com/mary270/runboard/pull/20)

Then the end-to-end app, with the [Django backend](https://github.com/mary270/runboard-backend) (its PRs #19 to #24 add the REST API these use):

12. [Log in to the Django backend](https://github.com/mary270/runboard/pull/21)
13. [Runs from the API instead of localStorage](https://github.com/mary270/runboard/pull/22)
14. [Roles in the UI and creating projects](https://github.com/mary270/runboard/pull/23)
15. [Import and export through the API](https://github.com/mary270/runboard/pull/24)
16. [End-to-end test with Playwright](https://github.com/mary270/runboard/pull/25)
