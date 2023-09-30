import rehypePrism from '@mapbox/rehype-prism'
import mdx from '@mdx-js/rollup'
import react from '@vitejs/plugin-react'
import rehypeSlug from 'rehype-slug'
import rehypeToc from 'rehype-toc'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import {defineConfig} from 'vite'
import checker from 'vite-plugin-checker'
import svgrPlugin from 'vite-plugin-svgr'
import viteTsconfigPaths from 'vite-tsconfig-paths'
import {configDefaults} from 'vitest/config'
import {
  rehypePost,
  remarkLoadContent,
  remarkLoadDoc,
  sitemap,
} from './src/utils/mdx/plugins'

// https://vitejs.dev/config/
export default defineConfig((env) => ({
  plugins: [
    {enforce: 'pre', ...sitemap()},
    {
      enforce: 'pre',
      ...mdx({
        rehypePlugins: [
          rehypePrism,
          rehypeSlug,
          [rehypeToc, {headings: ['h2', 'h3', 'h4']}],
          rehypePost,
        ],
        remarkPlugins: [
          remarkFrontmatter,
          remarkLoadDoc,
          remarkGfm,
          remarkLoadContent,
        ],
      }),
    },
    react(),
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
}))
