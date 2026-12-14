import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export async function startMocks() {
  const worker = setupWorker(...handlers)
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
  window.__dergesaMocks = { reset: async () => { (await import('./db')).reset(); location.reload() } }
}
