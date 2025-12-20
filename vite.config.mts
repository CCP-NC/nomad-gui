import mdx from '@mdx-js/rollup'
import {tanstackRouter} from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import {createRequire} from 'node:module'
import path from 'node:path'
import rehypePrism from 'rehype-prism-plus'
import rehypeSlug from 'rehype-slug'
import rehypeToc from 'rehype-toc'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import {Plugin} from 'unified'
import checker from 'vite-plugin-checker'
import eslintPlugin from 'vite-plugin-eslint2'
import {viteStaticCopy} from 'vite-plugin-static-copy'
import svgrPlugin from 'vite-plugin-svgr'
import viteTsconfigPaths from 'vite-tsconfig-paths'
import {configDefaults, defineConfig} from 'vitest/config'

import {rehypePost, remarkLoadContent} from './src/dev/mdx/plugins'

const require = createRequire(import.meta.url)
const cMapsDir = path.join(
  path.dirname(require.resolve('pdfjs-dist/package.json')),
  'cmaps',
)
const standardFontsDir = path.join(
  path.dirname(require.resolve('pdfjs-dist/package.json')),
  'standard_fonts',
)

// https://vitejs.dev/config/
// https://vitest.dev/config/
export default defineConfig((env) => ({
  plugins: [
    tanstackRouter({
      autoCodeSplitting: true,
      routesDirectory: './src/routes',
      generatedRouteTree: './src/routeTree.gen.ts',
    }),
    {
      enforce: 'pre',
      ...mdx({
        rehypePlugins: [
          rehypePrism as unknown as Plugin,
          rehypeSlug,
          [rehypeToc, {headings: ['h2', 'h3', 'h4']}],
          rehypePost,
        ],
        remarkPlugins: [remarkFrontmatter, remarkGfm, remarkLoadContent],
      }),
    },
    react(),
    env.mode !== 'test' &&
      eslintPlugin({
        exclude: ['/virtual:/**', 'node_modules/**'],
      }),
    env.mode !== 'test' &&
      checker({
        overlay: {initialIsOpen: false, position: 'tr'},
        typescript: true,
        eslint: {
          lintCommand: 'eslint "./src/**/*.{ts,tsx}"',
          useFlatConfig: true,
        },
      }),
    viteStaticCopy({
      targets: [
        {src: cMapsDir, dest: ''},
        {src: standardFontsDir, dest: ''},
      ],
    }),
    viteTsconfigPaths(),
    svgrPlugin(),
  ],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
  },
  server: {
    port: 3000,
  },
  esbuild: {
    target: 'es2022',
  },
  build: {
    target: 'es2022',
    outDir: 'build',
    // This should be lowered once we have a better way to handle large chunks
    chunkSizeWarningLimit: 8000,
    rollupOptions: {
      output: {
        manualChunks: {
          'rehype-prism-plus': ['rehype-prism-plus'],
          'material-react-table': ['material-react-table'],
          'react-pdf': ['react-pdf'],
          msw: ['msw'],
          'plotly.js-dist-min': ['plotly.js-dist-min'],
        },
      },
    },
  },
  optimizeDeps: {
    esbuildOptions: {
      target: 'esnext',
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './setup-tests.ts',
    include: ['src/**/*.test.?(c|m)[jt]s?(x)'],
    exclude: [...configDefaults.exclude],
    testTimeout: 10000,
    hookTimeout: 30000,
    clearMocks: true,
    outputFile: {
      junit: 'junit-report.xml',
    },
    coverage: {
      extension: ['tsx', 'ts'],
      exclude: [
        '**/*.stories.*',
        '**/*.helper.*',
        'src/*.*',
        'src/components/richText/**/*',
        'src/dev/**/*',
        'src/mocks/**/*.ts',
        // only 'src/page/apps' included
        'src/pages/documentation/*',
        'src/pages/entry/*',
        'src/pages/groups/*',
        'src/pages/home/*',
        'src/pages/upload/*',
        'src/pages/uploads/*',
      ],
      all: true,
      provider: 'istanbul',
      reporter: ['cobertura', 'lcov', 'text', 'html'],
    },
  },
}))
