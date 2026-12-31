import { resolve } from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.{ts,tsx}'],
      exclude: ['**/__tests__/**'],
      reporter: ['text', 'json-summary', 'html'],
      thresholds: {
        lines: 90, branches: 80, functions: 85,
        'packages/control-bar/src/**': { lines: 95, branches: 85, functions: 85 },
        'packages/cron-input/src/**': { lines: 90, branches: 90, functions: 90 },
        'packages/datetime-range/src/**': { lines: 85, branches: 78, functions: 80 },
        'packages/filter-input/src/**': { lines: 95, branches: 75, functions: 90 },
        'packages/side-panel/src/**': { lines: 95, branches: 90, functions: 85 },
        'packages/unit/src/**': { lines: 100, branches: 100, functions: 100 },
      },
    },
    projects: [
      {
        plugins: [react()],
        resolve: {
          alias: { '@': resolve(__dirname, 'packages/datetime-range/src') },
        },
        test: {
          name: 'datetime-range',
          environment: 'jsdom',
          globals: true,
          setupFiles: ['./vitest.setup.ts'],
          include: [
            'packages/datetime-range/**/*.test.ts',
            'packages/datetime-range/**/*.test.tsx',
          ],
        },
      },
      {
        plugins: [react()],
        test: {
          name: 'packages',
          environment: 'jsdom',
          globals: true,
          setupFiles: ['./vitest.setup.ts'],
          include: [
            'packages/filter-input/**/*.test.ts',
            'packages/filter-input/**/*.test.tsx',
            'packages/side-panel/**/*.test.ts',
            'packages/side-panel/**/*.test.tsx',
            'packages/unit/**/*.test.ts',
            'packages/unit/**/*.test.tsx',
          ],
        },
      },
      {
        plugins: [react()],
        resolve: {
          alias: { '@': resolve(__dirname, 'packages/cron-input/src') },
        },
        test: {
          name: 'cron-input',
          environment: 'jsdom',
          globals: true,
          setupFiles: ['./vitest.setup.ts'],
          include: [
            'packages/cron-input/**/*.test.ts',
            'packages/cron-input/**/*.test.tsx',
          ],
        },
      },
      {
        plugins: [react()],
        test: {
          name: 'control-bar',
          environment: 'jsdom',
          globals: true,
          setupFiles: ['./vitest.setup.ts'],
          include: [
            'packages/control-bar/**/*.test.ts',
            'packages/control-bar/**/*.test.tsx',
          ],
        },
      },
    ],
  },
})
