// frontend/vite.config.js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Send these paths on to Django, keeping the browser's Host header
// (changeOrigin: false), so Django sees every request as coming from
// http://localhost:5173, the address in your browser.
const django = { target: 'http://127.0.0.1:8000', changeOrigin: false }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': django,
      '/_allauth': django,
      '/accounts': django,
      '/static': django,
      '/ws': { ...django, ws: true },
    },
  },
})
