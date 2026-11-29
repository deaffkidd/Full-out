import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    outDir: 'app',
    emptyOutDir: true,
  },
  server: {
    host: '0.0.0.0',
    port: 8734,
  },
  plugins: [react()],
})
