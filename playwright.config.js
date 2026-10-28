// End-to-end tests: the real React app talking to the real Django backend in a browser.
//
// Playwright starts both servers itself, on their own ports (5175 and 8001), so the tests
// never use the dev servers you may have running. The backend gets a fresh SQLite file
// (DJANGO_DB_PATH), so they never touch your db.sqlite3 either.
//
// The backend is found next to this repo (../runboard-backend), or at BACKEND_DIR.
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'

const here = path.dirname(fileURLToPath(import.meta.url))
const backendDir = path.resolve(process.env.BACKEND_DIR ?? path.join(here, '..', 'runboard-backend'))
const venvPython =
  process.platform === 'win32'
    ? path.join(backendDir, '.venv', 'Scripts', 'python.exe')
    : path.join(backendDir, '.venv', 'bin', 'python')
const python = process.env.BACKEND_PYTHON ?? venvPython

const API_PORT = 8001
const WEB_PORT = 5175

// An empty database for every run: migrate creates the tables, flush empties them (and
// Django's post_migrate signal puts the role groups back), and the fixture adds one dataset
// and two models, the catalog a new user needs to make a project and a run.
// It is not deleted here: Playwright loads this file again in each worker, after the
// server has started, and would delete the database under it.
const database = path.join(os.tmpdir(), 'runboard-e2e.sqlite3')
const catalog = path.join(here, 'e2e', 'catalog.json')

export default defineConfig({
  testDir: './e2e',
  // One test walks through the whole app; there is nothing to run in parallel.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: `"${python}" manage.py migrate --noinput && "${python}" manage.py flush --noinput && "${python}" manage.py loaddata "${catalog}" && "${python}" manage.py runserver 127.0.0.1:${API_PORT} --noreload`,
      cwd: backendDir,
      url: `http://127.0.0.1:${API_PORT}/health/`,
      // env replaces the whole environment, so the current one is passed on. Without it,
      // Python on Windows loses SYSTEMROOT and can't make the random salt for a password.
      env: { ...process.env, DJANGO_DEBUG: 'true', DJANGO_DB_PATH: database },
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: `npm run dev -- --port ${WEB_PORT} --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      // vite.config.js reads this, so /api/ goes to the test backend.
      env: { ...process.env, API_TARGET: `http://127.0.0.1:${API_PORT}` },
      timeout: 120_000,
      reuseExistingServer: false,
    },
  ],
})
