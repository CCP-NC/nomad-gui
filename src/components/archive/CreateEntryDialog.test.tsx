import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {ReactNode, useState} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import type {EntrySchema} from '../../hooks/useEntrySchemas'
import CreateEntryDialog from './CreateEntryDialog'

const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

const mockCreateEntry = vi.fn()
const mockReset = vi.fn()
vi.mock('../../hooks/useCreateEntry', () => ({
  useCreateEntry: () => ({
    mutateAsync: mockCreateEntry,
    isPending: false,
    reset: mockReset,
  }),
}))

const mockSchemas: EntrySchema[] = [
  {
    id: 'nomad.datamodel.TestSchema',
    name: 'TestSchema',
    description: 'A test schema',
    isBuiltin: true,
    source: 'builtin',
    sourceLabel: 'OASIS',
    categoryId: 'BasicElnCategory',
    categoryLabel: 'Basic ELN',
    section: {} as EntrySchema['section'],
    m_def: 'nomad.datamodel.TestSchema',
    template: {name: 'default test'},
  },
  {
    id: 'nomad.datamodel.OtherSchema',
    name: 'OtherSchema',
    description: 'Another schema',
    isBuiltin: true,
    source: 'builtin',
    sourceLabel: 'OASIS',
    categoryId: 'UseCaseElnCategory',
    categoryLabel: 'Use-cases',
    section: {} as EntrySchema['section'],
    m_def: 'nomad.datamodel.OtherSchema',
  },
  {
    id: '/uploads/proj-1/entries/schema-entry/archive/definitions/section_definitions/0',
    name: 'UploadedSchema',
    description: 'Uploaded schema',
    isBuiltin: false,
    source: 'uploaded',
    sourceLabel: 'schema.archive.yaml',
    section: {} as EntrySchema['section'],
    m_def:
      '../upload/raw/schema.archive.yaml#/definitions/section_definitions/0',
    m_def_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  },
]

const mockUseBuiltinEntrySchemas = vi.fn(() => ({
  data: mockSchemas.filter((s) => s.isBuiltin),
  isLoading: false,
  isError: false,
  error: null,
}))

const mockUseUploadedEntrySchemas = vi.fn(
  (
    owner?: 'upload' | 'user' | 'visible',
    search?: string,
    options?: {enabled?: boolean; uploadId?: string},
  ) => ({
    data: options?.enabled ? mockSchemas.filter((s) => !s.isBuiltin) : [],
    total: options?.enabled
      ? mockSchemas.filter((s) => !s.isBuiltin).length
      : 0,
    isLoading: false,
    isError: false,
    error: null,
  }),
)

vi.mock('../../hooks/useEntrySchemas', () => ({
  useBuiltinEntrySchemas: () => mockUseBuiltinEntrySchemas(),
  useUploadedEntrySchemas: (
    owner?: 'upload' | 'user' | 'visible',
    search?: string,
    options?: {enabled?: boolean; uploadId?: string},
  ) => mockUseUploadedEntrySchemas(owner, search, options),
}))

const mockShowError = vi.fn()
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: mockShowError}),
}))

const mockTogglePinned = vi.fn()
vi.mock('../userStorage/useUserStoragePinned', () => ({
  useUserStoragePinned: () => [[], mockTogglePinned, vi.fn(), true],
}))

const mockAddRecent = vi.fn()
vi.mock('../userStorage/useUserStorageRecent', () => ({
  __esModule: true,
  default: () => ({
    add: mockAddRecent,
    recent: [],
    remove: vi.fn(),
    reset: vi.fn(),
    enabled: true,
  }),
}))

vi.mock('../schemas/PinnedSchemas', () => ({
  __esModule: true,
  default: ({onSelect}: {onSelect: (item: {id: string}) => void}) => (
    <button
      data-testid='pinned-schemas'
      onClick={() => onSelect({id: mockSchemas[0].id})}
    >
      PinnedSchemas
    </button>
  ),
}))

vi.mock('../schemas/RecentSchemas', () => ({
  __esModule: true,
  default: ({onSelect}: {onSelect: (item: {id: string}) => void}) => (
    <button
      data-testid='recent-schemas'
      onClick={() => onSelect({id: mockSchemas[0].id})}
    >
      RecentSchemas
    </button>
  ),
}))

vi.mock('./EntrySchemaList', () => ({
  __esModule: true,
  default: ({
    onSelect,
    schemas,
    header,
    notice,
    categoryOptions,
    onCategoryFilterChange,
  }: {
    onSelect: (schema: EntrySchema) => void
    schemas: EntrySchema[]
    header?: ReactNode
    notice?: ReactNode
    categoryOptions?: {id: string; label: string}[]
    onCategoryFilterChange?: (value: string) => void
  }) => (
    <div data-testid='entry-schema-list'>
      {header}
      {categoryOptions?.map((option) => (
        <button
          key={option.id}
          type='button'
          onClick={() => onCategoryFilterChange?.(option.id)}
        >
          {option.label}
        </button>
      ))}
      {schemas.map((s) => (
        <button
          key={s.id}
          data-testid={`schema-${s.id}`}
          onClick={() => onSelect(s)}
        >
          {s.name}
        </button>
      ))}
      {notice}
    </div>
  ),
}))

vi.mock('../schemas/PinnedSchema', () => ({
  __esModule: true,
  default: ({title}: {title: string}) => (
    <span data-testid='selected-schema'>{title}</span>
  ),
}))

vi.mock('../page/PageActions', () => ({
  PageActions: () => null,
}))

beforeEach(() => {
  vi.clearAllMocks()
  // clearAllMocks only clears recorded calls: a *Once implementation queued by
  // a test that failed before consuming it would leak into the next test.
  mockCreateEntry.mockReset()
})

const user = userEvent.setup()

const renderDialog = (props?: Partial<{projectId: string; path: string}>) => {
  const onClose = vi.fn()
  const ControlledDialog = () => {
    const [open, setOpen] = useState(true)
    return (
      <CreateEntryDialog
        open={open}
        onClose={() => {
          onClose()
          setOpen(false)
        }}
        projectId={props?.projectId ?? 'proj-1'}
        path={props?.path}
      />
    )
  }
  const utils = render(<ControlledDialog />)
  return {...utils, onClose}
}

describe('CreateEntryDialog', () => {
  it('only enables uploaded schema loading while the dialog is open and the custom schemas tab is active', async () => {
    const {rerender} = render(
      <CreateEntryDialog open={false} onClose={vi.fn()} projectId='proj-1' />,
    )
    expect(mockUseUploadedEntrySchemas).toHaveBeenLastCalledWith('upload', '', {
      enabled: false,
      uploadId: 'proj-1',
    })

    rerender(
      <CreateEntryDialog open={true} onClose={vi.fn()} projectId='proj-1' />,
    )
    expect(mockUseUploadedEntrySchemas).toHaveBeenLastCalledWith('upload', '', {
      enabled: false,
      uploadId: 'proj-1',
    })

    await user.click(screen.getByRole('tab', {name: 'Custom schemas'}))
    expect(mockUseUploadedEntrySchemas).toHaveBeenLastCalledWith('upload', '', {
      enabled: true,
      uploadId: 'proj-1',
    })
  })

  it('shows schema selection step initially', () => {
    renderDialog()
    expect(
      screen.getByText('Create a new entry from schema'),
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', {name: 'Built-in schemas'})).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByTestId('entry-schema-list')).toBeInTheDocument()
  })

  it('selects a schema from the table', async () => {
    renderDialog()
    expect(screen.queryByTestId('selected-schema')).not.toBeInTheDocument()
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
    expect(screen.getByTestId('selected-schema')).toBeInTheDocument()
  })

  it('shows uploaded schemas in the custom schemas tab', async () => {
    renderDialog()
    expect(
      screen.queryByTestId(`schema-${mockSchemas[2].id}`),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', {name: 'Custom schemas'}))

    expect(
      screen.getByTestId(`schema-${mockSchemas[2].id}`),
    ).toBeInTheDocument()
  })

  it('filters built-in schemas by category', async () => {
    renderDialog()
    expect(
      screen.getByTestId(`schema-${mockSchemas[0].id}`),
    ).toBeInTheDocument()
    expect(
      screen.getByTestId(`schema-${mockSchemas[1].id}`),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: 'Use-cases'}))

    expect(
      screen.queryByTestId(`schema-${mockSchemas[0].id}`),
    ).not.toBeInTheDocument()
    expect(
      screen.getByTestId(`schema-${mockSchemas[1].id}`),
    ).toBeInTheDocument()
  })

  it('selects a schema from pinned schemas', async () => {
    renderDialog()
    expect(screen.queryByTestId('selected-schema')).not.toBeInTheDocument()
    await user.click(screen.getByTestId('pinned-schemas'))
    expect(screen.getByTestId('selected-schema')).toBeInTheDocument()
  })

  it('selects a schema from recent schemas', async () => {
    renderDialog()
    expect(screen.queryByTestId('selected-schema')).not.toBeInTheDocument()
    await user.click(screen.getByTestId('recent-schemas'))
    expect(screen.getByTestId('selected-schema')).toBeInTheDocument()
  })

  it('navigates back from filename step to schema step', async () => {
    renderDialog()

    // Selecting a schema advances directly to the filename step
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))

    expect(screen.getByText(/enter a filename/i)).toBeInTheDocument()

    // Go back to the schema selection step
    await user.click(screen.getByRole('button', {name: /back/i}))
    expect(screen.getByTestId('entry-schema-list')).toBeInTheDocument()
  })

  it('disables Back button on first step', () => {
    renderDialog()
    expect(screen.getByRole('button', {name: /back/i})).toBeDisabled()
  })

  it('disables Next button when no schema selected', () => {
    renderDialog()
    expect(screen.getByRole('button', {name: /next/i})).toBeDisabled()
  })

  it('disables Create button when filename is empty', async () => {
    renderDialog()
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))

    expect(screen.getByRole('button', {name: /create/i})).toBeDisabled()
  })

  it('creates entry successfully and navigates', async () => {
    mockCreateEntry.mockResolvedValueOnce('entry-123')
    const {onClose} = renderDialog()

    // Selecting a schema advances to the filename step
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))

    // Type filename and submit with Enter
    const input = screen.getByRole('textbox')
    await user.type(input, 'my-file{Enter}')

    await waitFor(() => {
      expect(mockCreateEntry).toHaveBeenCalledWith({
        projectId: 'proj-1',
        filename: 'my-file',
        m_def: mockSchemas[0].m_def,
        m_def_id: mockSchemas[0].m_def_id,
        template: mockSchemas[0].template,
      })
    })

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/projects/proj-1/entries/entry-123/archive/data',
      })
    })

    expect(mockAddRecent).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })

  it('creates entries from uploaded schemas with definition ids', async () => {
    mockCreateEntry.mockResolvedValueOnce('entry-456')
    renderDialog()

    await user.click(screen.getByRole('tab', {name: 'Custom schemas'}))
    await user.click(screen.getByTestId(`schema-${mockSchemas[2].id}`))
    await user.type(screen.getByRole('textbox'), 'custom-file{Enter}')

    await waitFor(() => {
      expect(mockCreateEntry).toHaveBeenCalledWith({
        projectId: 'proj-1',
        filename: 'custom-file',
        m_def: mockSchemas[2].m_def,
        m_def_id: mockSchemas[2].m_def_id,
        template: mockSchemas[2].template,
      })
    })
  })

  it('shows error when entry already exists', async () => {
    mockCreateEntry.mockRejectedValueOnce(new Error('File already exists'))
    renderDialog()
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))

    const input = screen.getByRole('textbox')
    await user.type(input, 'duplicate-file{Enter}')

    await waitFor(() => {
      expect(
        screen.getByText('An entry with this filename already exists.'),
      ).toBeInTheDocument()
    })
  })

  it('shows generic error message on create failure', async () => {
    mockCreateEntry.mockRejectedValueOnce(new Error('Network error'))
    renderDialog()
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))

    const input = screen.getByRole('textbox')
    await user.type(input, 'some-file{Enter}')

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument()
    })
  })

  it('calls onClose on Cancel', async () => {
    const {onClose} = renderDialog()
    await user.click(screen.getByRole('button', {name: /cancel/i}))
    expect(onClose).toHaveBeenCalled()
  })

  describe('filename validation', () => {
    async function openToFilenameStep() {
      const utils = renderDialog()
      // Selecting a schema advances directly to the filename step
      await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
      return utils
    }

    it('shows error for filename containing "/"', async () => {
      await openToFilenameStep()
      const input = screen.getByRole('textbox')
      await user.type(input, 'path/file')

      await waitFor(() => {
        expect(
          screen.getByText('Filename must not contain "/".'),
        ).toBeInTheDocument()
      })
    })

    it('shows error for filename "."', async () => {
      await openToFilenameStep()
      const input = screen.getByRole('textbox')
      await user.type(input, '.')

      await waitFor(() => {
        expect(
          screen.getByText('Filename must not be "." or "..".'),
        ).toBeInTheDocument()
      })
    })

    it('shows error for filename ".."', async () => {
      await openToFilenameStep()
      const input = screen.getByRole('textbox')
      await user.type(input, '..')

      await waitFor(() => {
        expect(
          screen.getByText('Filename must not be "." or "..".'),
        ).toBeInTheDocument()
      })
    })

    it('disables Create button when there is a validation error', async () => {
      await openToFilenameStep()
      const input = screen.getByRole('textbox')
      await user.type(input, 'path/file')

      await waitFor(() => {
        expect(screen.getByRole('button', {name: /create/i})).toBeDisabled()
      })
    })
  })
})
