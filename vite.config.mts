import rehypePrism from '@mapbox/rehype-prism'
import mdx from '@mdx-js/rollup'
import react from '@vitejs/plugin-react'
import rehypeSlug from 'rehype-slug'
import rehypeToc from 'rehype-toc'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import {defineConfig} from 'vite'
import checker from 'vite-plugin-checker'
import eslintPlugin from 'vite-plugin-eslint'
import pluginRewriteAll from 'vite-plugin-rewrite-all'
import svgrPlugin from 'vite-plugin-svgr'
import viteTsconfigPaths from 'vite-tsconfig-paths'
import {configDefaults} from 'vitest/config'

import {rehypePost, remarkLoadContent} from './src/utils/mdx/plugins'

export default defineConfig((env) => ({
  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        rehypePlugins: [
          rehypePrism,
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
        overlay: {initialIsOpen: false},
        typescript: true,
        eslint: {
          lintCommand: 'eslint "./src/**/*.{ts,tsx}"',
        },
      }),
    viteTsconfigPaths(),
    svgrPlugin(),
    pluginRewriteAll(),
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
    setupFiles: './setup-tests.ts',
    include: ['**/*.test.?(c|m)[jt]s?(x)'],
    exclude: [...configDefaults.exclude, './tests/e2e'],
    coverage: {
      extension: ['tsx', 'ts'],
      exclude: ['**/*.stories.?(c|m)[jt]s?(x)', '.storybook/**/*', 'src/*.*'],
      all: true,
      provider: 'istanbul',
      reporter: ['cobertura', 'lcov', 'text'],
    },
  },
}))
