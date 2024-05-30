import path from 'path'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  cacheDir: '.vite',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    coverage: {
      provider: 'istanbul',
      exclude: ['dist/**'],
      reporter: ['text-summary', 'json', 'html'],
    },
    environment: 'jsdom',
    include: ['**/*.spec.tsx'],
    setupFiles: ['./vitest.setup.ts'],
    reporters: ['basic'],
  },
})
