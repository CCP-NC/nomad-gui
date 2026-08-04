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
import oxlintPlugin from 'vite-plugin-oxlint'
import {viteStaticCopy} from 'vite-plugin-static-copy'
import svgrPlugin from 'vite-plugin-svgr'
import { configDefaults, defineConfig } from 'vitest/config'
import {normalizePath} from 'vite'


import {rehypePost, remarkLoadContent} from './src/dev/mdx/plugins'

const require = createRequire(import.meta.url)
const pdfjsDir = path.dirname(require.resolve('pdfjs-dist/package.json'))

const cMapsDir = normalizePath(path.join(pdfjsDir, 'cmaps'))
const standardFontsDir = normalizePath(
  path.join(pdfjsDir, 'standard_fonts'),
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
    react({
      babel: {
        /* react-compiler-runtime is used by React Compiler-generated imports for React 18. */
        plugins: [['babel-plugin-react-compiler', {target: '18'}]],
      },
    }),
    env.mode !== 'test' &&
      oxlintPlugin({
        path: 'src',
      }),
    viteStaticCopy({
      targets: [
        {src: cMapsDir, dest: ''},
        {src: standardFontsDir, dest: ''},
        // Serve the splash-screen logos from the web root so index.html can
        // reference them by a stable URL before the app bundle loads.
        // `stripBase` flattens away the `src/assets/` prefix so the files land
        // at the served root (`/nomad_logo_square_light.svg`).
        {
          src: 'src/assets/nomad_logo_square_*.svg',
          dest: '',
          rename: {stripBase: true},
        },
      ],
    }),
    svgrPlugin(),
  ],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    tsconfigPaths: true,
  },
  server: {
    port: 3000,
  },
  build: {
    target: 'es2022',
    outDir: 'build',
    chunkSizeWarningLimit: 8000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: (id: string) => {
                if (!/[\\/]node_modules[\\/]/.test(id)) return null
                if (
                  /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(
                    id,
                  )
                )
                  return 'vendor-react'
                if (/[\\/]node_modules[\\/]@mui[\\/]/.test(id))
                  return 'vendor-mui'
                if (/[\\/]node_modules[\\/]@emotion[\\/]/.test(id))
                  return 'vendor-emotion'
                if (/[\\/]node_modules[\\/]@tanstack[\\/]/.test(id))
                  return 'vendor-tanstack'
                if (/[\\/]node_modules[\\/]material-react-table[\\/]/.test(id))
                  return 'vendor-material-react-table'
                if (
                  /[\\/]node_modules[\\/](@lexical[\\/]|lexical[\\/])/.test(id)
                )
                  return 'vendor-lexical'
                if (/[\\/]node_modules[\\/]d3(-[^\\/]+)?[\\/]/.test(id))
                  return 'vendor-d3'
                return null
              },
            },
          ],
        },
      },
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
