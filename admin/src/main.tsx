import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted, bundled by Vite — an internal tool should not wait on a font CDN.
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
