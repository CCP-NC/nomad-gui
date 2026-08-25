import {ThemeProvider, createTheme} from '@mui/material/styles'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import type {EntrySchema} from '../../hooks/useEntrySchemas'
import {lightTheme} from '../theme/themeOptions'
import EntrySchemaList from './EntrySchemaList'

vi.mock('../userStorage/useUserStorage', () => ({
  useUserStorageEnabled: () => true,
}))

const theme = createTheme(lightTheme)

function renderList(ui: ReactNode) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
}

function schema(
  extras: Partial<EntrySchema> & Pick<EntrySchema, 'id' | 'name'>,
): EntrySchema {
  return {
    description: '',
    isBuiltin: true,
    section: {} as EntrySchema['section'],
    m_def: extras.id,
    ...extras,
  }
}

const schemas: EntrySchema[] = [
  schema({
    id: 'basic',
    name: 'Basic ELN',
    categoryId: 'BasicElnCategory',
    categoryLabel: 'Basic ELN',
  }),
  schema({
    id: 'use-case',
    name: 'Use case schema',
    categoryId: 'UseCaseElnCategory',
    categoryLabel: 'Use-cases',
  }),
]

describe('EntrySchemaList', () => {
  it('renders category chips and group headers for built-in schemas', () => {
    renderList(
      <EntrySchemaList
        schemas={schemas}
        isBuiltIn
        categoryFilter='all'
        categoryOptions={[
          {id: 'BasicElnCategory', label: 'Basic ELN'},
          {id: 'UseCaseElnCategory', label: 'Use-cases'},
        ]}
      />,
    )

    expect(screen.getByText('All')).toBeInTheDocument()
    expect(screen.getAllByText('Basic ELN').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Use-cases').length).toBeGreaterThan(0)
  })

  it('notifies when a category chip is selected', async () => {
    const onCategoryFilterChange = vi.fn()
    const user = userEvent.setup()
    renderList(
      <EntrySchemaList
        schemas={schemas}
        isBuiltIn
        categoryFilter='all'
        onCategoryFilterChange={onCategoryFilterChange}
        categoryOptions={[
          {id: 'BasicElnCategory', label: 'Basic ELN'},
          {id: 'UseCaseElnCategory', label: 'Use-cases'},
        ]}
      />,
    )

    await user.click(screen.getByRole('button', {name: 'Use-cases'}))
    expect(onCategoryFilterChange).toHaveBeenCalledWith('UseCaseElnCategory')
  })
})
