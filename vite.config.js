import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// No special config needed; we just build to dist and load it as an unpacked extension.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
})
