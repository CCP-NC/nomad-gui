import {ThemeProvider, createTheme} from '@mui/material/styles'
import {useQuery} from '@tanstack/react-query'
import {useParams} from '@tanstack/react-router'
import {act, render, screen, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {ReactNode} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import useApi from '../../api/useApi'
import {useSchemaDrawer} from '../../components/archive/SchemaDrawerContext'
import {
  addDefinitions,
  mockArchive,
} from '../../components/archive/archive.helper'
import {allArchives} from '../../components/archive/useArchive'
import useSelect from '../../components/navigation/useSelect'
import {lightTheme} from '../../components/theme/themeOptions'
import useAuth from '../../hooks/useAuth'
import {createMatchMedia} from '../../utils/test.helper'
import EntryArchive from './EntryArchive'
import EntryArchiveLoading from './EntryArchiveLoading'
import * as useEntryModule from './EntryContext'

vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  useSuspenseQuery: vi.fn(),
  useQuery: vi.fn(() => ({data: undefined, isLoading: false})),
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
  useParams: vi.fn(() => ({entryId: 'entryId', _splat: 'data'})),
}))

vi.mock('../../api/useApi')
vi.mock('./ArchiveTree', () => ({default: () => null}))
vi.mock('../../hooks/useAuth')
vi.mock('../../components/navigation/useSelect')
vi.mock('../../components/userStorage/useUserStorage', () => ({
  useUserStorage: () => [false, vi.fn(), vi.fn(), true],
}))

vi.mock('../../components/archive/SchemaDrawerContext', () => ({
  SchemaDrawerProvider: ({children}: {children: ReactNode}) => <>{children}</>,
  useSchemaDrawer: vi.fn(() => null),
}))

vi.mock('../../components/editor/SubSectionEditor', () => ({
  default: ({writable}: {writable: boolean}) => (
    <div data-testid='sub-section-editor' data-writable={String(writable)}>
      <input data-testid='archive-field' />
    </div>
  ),
}))

const focusMocks = vi.hoisted(() => ({
  enabled: false,
  isBrowsingSubtype: false,
}))

vi.mock('../../components/editor/useSubSectionSchema', () => ({
  useSubSectionSchema: () => ({
    isBrowsingSubtype: focusMocks.isBrowsingSubtype,
    setIsBrowsingSubtype: vi.fn(),
    schemaMenuAnchor: null,
    pendingDefinition: null,
    setPendingDefinition: vi.fn(),
    isPendingBrowsing: false,
    setIsPendingBrowsing: vi.fn(),
    runtimeDefinition: {name: 'Data'},
    inheritingSectionChoices: focusMocks.enabled
      ? [{m_def: 'base'}, {m_def: 'derived'}]
      : [],
    selectedDefinitionRef: undefined,
    canSwitchSubtype: focusMocks.enabled,
    handleSchemaMenuOpen: vi.fn(),
    handleSchemaMenuClose: vi.fn(),
    handleSubtypeChoice: vi.fn(),
    applySubtypeChange: vi.fn(),
    confirmPendingBrowsing: vi.fn(),
  }),
}))

afterEach(() => {
  allArchives.clear()
  vi.mocked(useParams).mockReturnValue({
    entryId: 'entryId',
    _splat: 'data',
  } as never)
  vi.mocked(useQuery).mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
  } as never)
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  vi.mocked(useSchemaDrawer).mockReturnValue(null)
  focusMocks.enabled = false
  focusMocks.isBrowsingSubtype = false
})

describe('EntryArchive', () => {
  it('tabs through the section header actions with visible focus under the application theme', async () => {
    vi.stubGlobal('matchMedia', createMatchMedia(1920))
    const user = userEvent.setup()
    const openSchemaDrawer = vi.fn()
    vi.mocked(useApi).mockReturnValue({} as never)
    vi.mocked(useAuth).mockReturnValue({user: undefined} as never)
    vi.mocked(useSelect).mockReturnValue({isPage: true} as never)
    mockArchive({
      entryId: 'entryId',
      data: addDefinitions({data: {name: 'test'}}),
      clearArchives: false,
    })
    vi.mocked(useSchemaDrawer).mockReturnValue({openSchemaDrawer})
    focusMocks.enabled = true

    render(
      <ThemeProvider theme={createTheme(lightTheme)}>
        <EntryArchive />
      </ThemeProvider>,
    )

    const changeSchema = screen.getByRole('button', {name: 'Change schema'})
    act(() => changeSchema.focus())
    expect(changeSchema).toHaveClass('Mui-focusVisible')

    await user.tab()
    const viewJson = screen.getByRole('button', {name: 'View JSON'})
    expect(viewJson).toHaveFocus()
    expect(viewJson).toHaveClass('Mui-focusVisible')

    await user.tab()
    const viewSchema = screen.getByRole('button', {name: 'View section schema'})
    expect(viewSchema).toHaveFocus()
    expect(viewSchema).toHaveClass('Mui-focusVisible')
    await user.keyboard('{Enter}')
    expect(openSchemaDrawer).toHaveBeenCalled()

    await user.tab({shift: true})
    expect(viewJson).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(
      screen.getByRole('dialog', {name: 'JSON Source'}),
    ).toBeInTheDocument()
  })

  it('focuses schema confirmation while browsing and leaves field focus to subsection creation', () => {
    vi.mocked(useApi).mockReturnValue({} as never)
    vi.mocked(useAuth).mockReturnValue({user: undefined} as never)
    vi.mocked(useSelect).mockReturnValue({isPage: true} as never)
    vi.mocked(useParams).mockReturnValue({
      entryId: 'entryId',
      _splat: 'data/new-section',
    } as never)
    vi.spyOn(useEntryModule, 'default').mockReturnValue({
      index: {entry_id: 'entryId', parser_name: 'parsers/archive'},
      preview: false,
    } as unknown as useEntryModule.EntryContextProps)
    mockArchive({entryId: 'entryId', clearArchives: false})

    focusMocks.enabled = true
    focusMocks.isBrowsingSubtype = true
    const view = render(<EntryArchive />)
    expect(screen.getByRole('button', {name: 'Confirm schema'})).toHaveFocus()

    focusMocks.enabled = false
    focusMocks.isBrowsingSubtype = false
    view.rerender(<EntryArchive />)
    expect(screen.getByTestId('archive-field')).not.toHaveFocus()
    view.unmount()
  })

  it('keeps the archive page structure while loading a subsection', () => {
    render(<EntryArchiveLoading />)

    const pageActions = screen.getByTestId('page-actions')
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    // the tree column is already in place, with its header
    expect(screen.getByTestId('archive-tree')).toHaveTextContent('Archive')
    const content = screen.getByTestId('archive-content')
    expect(content.querySelectorAll('.MuiSkeleton-root')).toHaveLength(3)
  })

  it('keeps non-archive-parser entries read-only even when the user can write', () => {
    vi.mocked(useApi).mockReturnValue({} as never)
    vi.mocked(useAuth).mockReturnValue({
      user: {profile: {sub: 'userId'}},
    } as never)
    vi.mocked(useSelect).mockReturnValue({isPage: true} as never)
    mockArchive({
      entryId: 'entryId',
      data: addDefinitions({
        data: {
          editable_value: 'test',
        },
      }),
      clearArchives: false,
    })
    vi.spyOn(useEntryModule, 'default').mockReturnValue({
      index: {
        entry_id: 'entryId',
        parser_name: 'parsers/not-archive',
        published: false,
        main_author: {user_id: 'userId'},
      },
      preview: false,
    } as unknown as useEntryModule.EntryContextProps)

    render(<EntryArchive />)

    expect(screen.getByTestId('sub-section-editor')).toHaveAttribute(
      'data-writable',
      'false',
    )
    expect(
      screen.queryByRole('button', {name: /save/i}),
    ).not.toBeInTheDocument()
  })

  it('renders complete schema package definitions', () => {
    vi.mocked(useApi).mockReturnValue({} as never)
    vi.mocked(useAuth).mockReturnValue({user: undefined} as never)
    vi.mocked(useSelect).mockReturnValue({isPage: true} as never)
    vi.mocked(useParams).mockReturnValue({
      entryId: 'entryId',
      _splat: 'definitions',
    } as never)
    vi.mocked(useQuery).mockReturnValue({
      data: {
        definitions: {
          name: 'Complete schema',
          section_definitions: [
            {
              name: 'Element',
              quantities: [
                {
                  name: 'order_number',
                  type: {type_kind: 'python', type_data: 'int'},
                  shape: [],
                },
              ],
              sub_sections: [
                {
                  name: 'properties',
                  sub_section: {
                    name: 'Properties',
                    quantities: [],
                    sub_sections: [],
                    base_sections: [],
                  },
                },
              ],
              base_sections: [],
            },
          ],
        },
      },
      isLoading: false,
      isError: false,
    } as never)
    mockArchive({
      entryId: 'entryId',
      data: {
        definitions: {
          name: 'Sanitized schema',
          section_definitions: [
            {
              name: 'Element',
              quantities: [],
              sub_sections: [],
              base_sections: [],
            },
          ],
        },
      } as never,
      clearArchives: false,
    })
    vi.spyOn(useEntryModule, 'default').mockReturnValue({
      index: {entry_id: 'entryId', parser_name: 'parsers/archive'},
      preview: false,
    } as never)

    render(<EntryArchive />)

    expect(screen.getByText('Complete schema')).toBeInTheDocument()
    expect(screen.getByText('1 quantity')).toBeInTheDocument()
    expect(screen.getByText('1 subsection')).toBeInTheDocument()
  })
})
