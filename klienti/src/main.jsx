import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/hanken-grotesk/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './index.css'
import { initI18n } from './app/i18n'
import { AppRoot } from './app/AppRoot'

async function enableMocks() {
  // Statically false in production builds, so MSW and the mocks are tree-shaken away.
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== 'false') {
    const { startMocks } = await import('./mocks/browser')
    await startMocks()
    window.__DERGESA_MOCKS__ = true
  }
}

Promise.all([enableMocks(), initI18n()]).then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <AppRoot />
    </StrictMode>,
  )
})
