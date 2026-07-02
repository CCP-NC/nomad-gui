import {fixupPluginRules} from '@eslint/compat'
import {FlatCompat} from '@eslint/eslintrc'
import js from '@eslint/js'
import react from 'eslint-plugin-react'
import reactCompiler from 'eslint-plugin-react-compiler'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import {defineConfig} from 'eslint/config'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
})

export default defineConfig([
  {
    extends: compat.extends(
      'eslint:recommended',
      'plugin:react/recommended',
      'plugin:@typescript-eslint/recommended',
      'plugin:mdx/recommended',
      'prettier',
      'plugin:storybook/recommended',
    ),

    plugins: {
      react,
      'react-compiler': reactCompiler,
      'react-hooks': fixupPluginRules(reactHooks),
      'react-refresh': reactRefresh,
    },

    settings: {
      'mdx/code-blocks': false,
      'mdx/language-mapper': {},

      react: {
        version: 'detect',
      },

      'typescript.format.insertSpaceAfterOpeningAndBeforeClosingNonemptyBraces': false,
    },

    rules: {
      semi: ['error', 'never'],

      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          ignoreRestSiblings: true,
        },
      ],

      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
      'react/prop-types': 0,
      'react-compiler/react-compiler': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': 'warn',
      'no-console': 1,

      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@mui/*/*/*'],
              message: 'Avoid deep imports from MUI.',
            },
            {
              group: ['@mui/icons-material', '@mui/icons-material/*'],
              message:
                'Import icons from src/components/misc/icons.tsx instead.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/components/search/SearchContext.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      'no-console': 'off',
      'no-empty': 'off',
      'no-undef': 'off',
      'react/display-name': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['src/models/**/*.d.ts'],
    linterOptions: {
      reportUnusedDisableDirectives: 'off',
    },
  },
  {
    files: [
      'src/components/values/containers/ContainerControl.tsx',
      'src/components/localStorage/LocalStorageProvider.tsx',
      'src/components/localStorage/useLocalStorage.ts',
      'src/components/userStorage/UserStorageProvider.tsx',
      'src/components/userStorage/useUserStorage.ts',
      'src/components/userStorage/useUserStoragePinned.ts',
      'src/components/userStorage/useUserStorageRecent.tsx',
      'src/hooks/useAsyncConditional.tsx',
      'src/hooks/useElementId.tsx',
      'src/hooks/useEntryReferences.tsx',
      'src/components/table/ControlledDataTable.tsx',
      'src/components/page/FilesTreeProvider.tsx',
      'src/components/page/FilesTree.tsx',
      'src/components/page/Page.tsx',
      'src/components/archive/useArchive.tsx',
      'src/components/search/Dashboard.tsx',
      'src/components/search/SearchPage.tsx',
      'src/components/search/SearchResults.tsx',
      'src/components/values/primitives/ReferenceSelectDialog.tsx',
      'src/components/values/primitives/ReferenceSelectDialogContent.tsx',
      'src/components/search/SearchContext.tsx',
      'src/components/visualization/Structure.tsx',
      'src/components/visualization/BrillouinZone.tsx',
      'src/recoilShim.ts',
    ],
    rules: {
      'react-compiler/react-compiler': 'off',
    },
  },
])
