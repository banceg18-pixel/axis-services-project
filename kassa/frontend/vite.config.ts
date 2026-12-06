/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  // « --mode demo » (npm run dev:demo / build:demo) : faux serveur dans le navigateur, sans backend.
  define: mode === 'demo' ? { 'import.meta.env.VITE_MOCK_API': JSON.stringify('true') } : {},
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    // Le backend Laravel tourne sur :8000 ; le proxy garde le même origine pour les cookies Sanctum.
    proxy: {
      '/api': 'http://localhost:8000',
      '/sanctum': 'http://localhost:8000',
      // Connexion Google : redirections OAuth servies par le backend.
      '/auth/google': 'http://localhost:8000',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
}))
