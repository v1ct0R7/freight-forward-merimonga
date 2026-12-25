import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'

/**
 * Serves the MSW service worker in development only.
 * The file is never copied into `public/`, so a production build cannot contain it.
 */
function mswDevWorker() {
  return {
    name: 'msw-dev-worker',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== '/mockServiceWorker.js') return next()
        const file = fileURLToPath(new URL('./node_modules/msw/lib/mockServiceWorker.js', import.meta.url))
        res.setHeader('Content-Type', 'application/javascript')
        res.setHeader('Service-Worker-Allowed', '/')
        res.end(fs.readFileSync(file))
      })
    },
  }
}

// The client backend (backend/client). Same address for the browser, so the login cookie just works.
const proxy = { '/api': process.env.CLIENT_BACKEND_URL || 'http://localhost:4001' }

export default defineConfig({
  plugins: [react(), tailwindcss(), mswDevWorker()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5000, strictPort: true, proxy },
  preview: { port: 5000, proxy },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1600,
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/features/quote/engine/**/*.js'],
      exclude: ['**/*.test.js', '**/index.js'],
      thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 },
      reporter: ['text', 'text-summary'],
    },
  },
})
