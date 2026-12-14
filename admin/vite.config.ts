import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

/**
 * KAWN Fulfilment runs as its own application on its own port.
 *
 * `strictPort` is on deliberately: if 5174 is taken, failing loudly is better
 * than silently moving to 5175, because staff bookmark this address and the
 * API's CORS allowlist names it.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    strictPort: true,
  },
})
