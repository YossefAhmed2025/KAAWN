import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // The KAWN backend allows http://localhost:5173 in CORS_ORIGINS, so keep
    // this port stable instead of letting Vite pick the next free one.
    strictPort: true,
    proxy: {
      // Lets the app call `/api/...` in development without CORS preflight.
      // Remove this and point VITE_API_URL at the backend directly if you
      // prefer explicit cross-origin calls.
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    sourcemap: false,
  },
});
