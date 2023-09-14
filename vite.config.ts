import {defineConfig} from 'vite'
import {configDefaults} from 'vitest/config'
import react from '@vitejs/plugin-react'
import viteTsconfigPaths from 'vite-tsconfig-paths'
import svgrPlugin from 'vite-plugin-svgr'
import checker from 'vite-plugin-checker'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    checker({
      overlay: {initialIsOpen: false},
      typescript: true,
      eslint: {
        lintCommand: 'eslint "./src/**/*.{ts,tsx}"',
      },
    }),
    viteTsconfigPaths(),
    svgrPlugin(),
  ],
  server: {
    port: 3000,
  },
  build: {
    outDir: 'build',
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './scripts/setup-tests.ts',
    exclude: [...configDefaults.exclude, './tests/e2e'],
    coverage: {
      extension: ['tsx', 'ts'],
      all: true,
      provider: 'istanbul',
      reporter: ['cobertura', 'text'],
    },
  },
})
