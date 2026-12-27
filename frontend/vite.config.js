import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // en desarrollo, las llamadas a /api van al backend local
  server: { proxy: { '/api': 'http://localhost:8080' } },
})
