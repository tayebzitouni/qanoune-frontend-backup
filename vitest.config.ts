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
    // .ts as well as .tsx: not everything worth testing renders — the session
    // and API helpers are plain modules.
    include: ['**/*.spec.{ts,tsx}'],
    exclude: [...configDefaults.exclude],
    setupFiles: ['./vitest.setup.ts'],
    reporters: ['basic'],
  },
})
