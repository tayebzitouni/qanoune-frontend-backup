import path from 'path'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { configDefaults, coverageConfigDefaults } from 'vitest/config'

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
      exclude: [...coverageConfigDefaults.exclude],
      reporter: ['text-summary', 'json-summary', 'html'],
    },
    environment: 'jsdom',
    include: ['**/*.spec.tsx'],
    exclude: [...configDefaults.exclude],
    setupFiles: ['./vitest.setup.ts'],
    reporters: ['basic'],
  },
})
