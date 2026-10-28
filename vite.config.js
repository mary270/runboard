import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Forward the API to Django (python manage.py runserver), so the page and the API are
    // one site to the browser: the session cookie and the CSRF check work with no CORS.
    proxy: {
      '/api': {
        // API_TARGET lets the end-to-end tests point at their own backend (playwright.config.js).
        target: process.env.API_TARGET ?? 'http://127.0.0.1:8000',
        // Keep the browser's Host (localhost:5173). Vite's shorthand ('/api': url) rewrites
        // it to 127.0.0.1:8000, and Django then refuses every POST: the Origin header
        // (http://localhost:5173) no longer matches the Host it sees.
        changeOrigin: false,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    // The Playwright tests in e2e/ run in a real browser with `npm run test:e2e`, not here.
    include: ['src/**/*.test.{js,jsx}'],
  },
})
