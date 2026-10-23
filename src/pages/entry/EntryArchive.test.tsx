import {ThemeProvider, createTheme} from '@mui/material/styles'
import {useQuery} from '@tanstack/react-query'
import {useParams} from '@tanstack/react-router'
import {act, render, screen, waitFor, within} from '@testing-library/react'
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
import SubSectionEditor from '../../components/editor/SubSectionEditor'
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
  useSearch: () => ({}),
}))

vi.mock('../../api/useApi')
vi.mock('../../api/mutations', async (original) => ({
  ...(await original<typeof import('../../api/mutations')>()),
  useArchiveEdit: () => ({mutateAsync: vi.fn(), isPending: false}),
}))
vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: vi.fn(), showError: vi.fn()}),
}))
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
  default: vi.fn(({writable}: {writable: boolean}) => (
    <div data-testid='sub-section-editor' data-writable={String(writable)}>
      <input data-testid='archive-field' />
    </div>
  )),
}))

const focusMocks = vi.hoisted(() => ({
  enabled: false,
  isBrowsingSubtype: false,
  hasEnteredData: false,
  setIsBrowsingSubtype: vi.fn(),
  setIsPendingBrowsing: vi.fn(),
  handleSchemaMenuOpen: vi.fn(),
}))

vi.mock('../../components/editor/useSubSectionSchema', () => ({
  useSubSectionSchema: () => ({
    isBrowsingSubtype: focusMocks.isBrowsingSubtype,
    hasEnteredData: focusMocks.hasEnteredData,
    setIsBrowsingSubtype: focusMocks.setIsBrowsingSubtype,
    schemaMenuAnchor: null,
    pendingDefinition: null,
    setPendingDefinition: vi.fn(),
    isPendingBrowsing: false,
    setIsPendingBrowsing: focusMocks.setIsPendingBrowsing,
    runtimeDefinition: {name: 'Data'},
    inheritingSectionChoices: focusMocks.enabled
      ? [{m_def: 'base'}, {m_def: 'derived'}]
      : [],
    selectedDefinitionRef: undefined,
    canSwitchSubtype: focusMocks.enabled,
    handleSchemaMenuOpen: focusMocks.handleSchemaMenuOpen,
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
  focusMocks.hasEnteredData = false
})

describe('EntryArchive', () => {
  it.each(
    [
      {path: 'data', preview: false, showEditActions: true},
      {path: 'data', preview: true, showEditActions: true},
      {path: 'data/child', preview: false, showEditActions: true},
      {path: 'data/child', preview: true, showEditActions: true},
      {path: '', preview: false, showEditActions: false},
      {path: 'metadata', preview: false, showEditActions: false},
      {path: 'results', preview: false, showEditActions: false},
      {path: 'results', preview: true, showEditActions: false},
      {path: 'results/child', preview: false, showEditActions: false},
      {path: 'database', preview: false, showEditActions: false},
    ].flatMap((section) => [
      {...section, pendingEdits: false},
      {...section, pendingEdits: true},
    ]),
  )(
    'shows edit actions=$showEditActions at $path (Preview=$preview, pending edits=$pendingEdits)',
    ({path, preview, showEditActions, pendingEdits}) => {
      vi.stubGlobal('matchMedia', createMatchMedia(1920))
      vi.mocked(useApi).mockReturnValue({} as never)
      vi.mocked(useAuth).mockReturnValue({
        user: {profile: {sub: 'userId'}},
      } as never)
      vi.mocked(useSelect).mockReturnValue({isPage: true} as never)
      vi.mocked(useParams).mockReturnValue({
        entryId: 'entryId',
        _splat: path,
      } as never)
      mockArchive({
        data: addDefinitions({
          data: {name: 'after', child: {}},
          metadata: {},
          results: {child: {}},
          database: {},
        }),
        changes: pendingEdits
          ? [
              {
                path: 'data/name',
                action: 'upsert',
                new_value: 'after',
                oldValue: 'before',
              },
            ]
          : [],
      })
      vi.spyOn(useEntryModule, 'default').mockReturnValue({
        index: {
          entry_id: 'entryId',
          parser_name: 'parsers/archive',
          published: false,
          main_author: {user_id: 'userId'},
        },
        preview,
      } as unknown as useEntryModule.EntryContextProps)

      render(<EntryArchive />)
      if (showEditActions) {
        expect(screen.getByRole('button', {name: 'Save'})).toHaveProperty(
          'disabled',
          !pendingEdits,
        )
        expect(screen.getByRole('button', {name: /Undo \(/})).toHaveProperty(
          'disabled',
          !pendingEdits,
        )
        expect(screen.getByRole('button', {name: /Redo \(/})).toBeDisabled()
      } else {
        expect(
          screen.queryByRole('button', {name: 'Save'}),
        ).not.toBeInTheDocument()
        expect(
          screen.queryByRole('button', {name: /Undo \(/}),
        ).not.toBeInTheDocument()
        expect(
          screen.queryByRole('button', {name: /Redo \(/}),
        ).not.toBeInTheDocument()
      }
      const back = screen.queryByRole('button', {name: 'Go to parent section'})
      if (path) {
        expect(back).toBeEnabled()
      } else {
        expect(back).not.toBeInTheDocument()
      }
      expect(screen.getByTestId('sub-section-editor')).toHaveAttribute(
        'data-writable',
        String(showEditActions && !preview),
      )
    },
  )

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

    const back = screen.getByRole('button', {name: 'Go to parent section'})
    act(() => back.focus())
    expect(back).toHaveClass('Mui-focusVisible')

    await user.tab()
    const changeSchema = screen.getByRole('button', {name: 'Change Schema'})
    expect(changeSchema).toHaveFocus()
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

  it.each([390, 1920])(
    'places schema selection above the card and focuses confirmation at %spx',
    async (width) => {
      const {default: ActualSubSectionEditor} = await vi.importActual<
        typeof import('../../components/editor/SubSectionEditor')
      >('../../components/editor/SubSectionEditor')
      await vi
        .mocked(SubSectionEditor)
        .withImplementation(ActualSubSectionEditor, async () => {
          const user = userEvent.setup()
          vi.stubGlobal('matchMedia', createMatchMedia(width))
          vi.mocked(useApi).mockReturnValue({} as never)
          vi.mocked(useAuth).mockReturnValue({user: undefined} as never)
          vi.mocked(useSelect).mockReturnValue({isPage: true} as never)
          vi.mocked(useSchemaDrawer).mockReturnValue({
            openSchemaDrawer: vi.fn(),
          })
          vi.mocked(useParams).mockReturnValue({
            entryId: 'entryId',
            _splat: 'data/new-section',
          } as never)
          vi.spyOn(useEntryModule, 'default').mockReturnValue({
            index: {entry_id: 'entryId', parser_name: 'parsers/archive'},
            preview: false,
          } as unknown as useEntryModule.EntryContextProps)
          mockArchive({
            entryId: 'entryId',
            data: addDefinitions({data: {'new-section': {}}}),
            clearArchives: false,
          })

          focusMocks.enabled = true
          focusMocks.isBrowsingSubtype = true
          const view = render(<EntryArchive />)
          const selection = screen.getByRole('region', {name: 'Section schema'})
          const card = screen
            .getByRole('button', {name: 'Go to parent section'})
            .closest('.MuiCard-root')!
          expect(
            selection.compareDocumentPosition(card) &
              Node.DOCUMENT_POSITION_FOLLOWING,
          ).toBeTruthy()
          expect(card).not.toContainElement(selection)
          expect(screen.getAllByText('Section schema')).toHaveLength(1)
          expect(
            within(card as HTMLElement).queryByText('Section schema'),
          ).not.toBeInTheDocument()
          expect(
            within(selection).getByRole('button', {name: 'Change schema'}),
          ).toHaveTextContent('Data')
          expect(within(selection).getByText('Browsing')).toBeInTheDocument()
          expect(
            within(selection).getByRole('button', {name: 'Confirm schema'}),
          ).toHaveFocus()
          expect(
            within(card as HTMLElement).queryByRole('button', {
              name: 'Change schema',
            }),
          ).not.toBeInTheDocument()
          expect(
            within(card as HTMLElement).queryByRole('button', {
              name: 'Confirm schema',
            }),
          ).not.toBeInTheDocument()

          await user.click(screen.getByRole('button', {name: 'Confirm schema'}))
          expect(focusMocks.setIsBrowsingSubtype).toHaveBeenCalledWith(false)
          focusMocks.isBrowsingSubtype = false
          view.rerender(<EntryArchive />)
          expect(
            screen.queryByRole('region', {name: 'Section schema'}),
          ).not.toBeInTheDocument()
          expect(screen.queryByText('Schema')).not.toBeInTheDocument()
          expect(screen.queryByText('Browsing')).not.toBeInTheDocument()
          expect(
            screen.queryByRole('button', {name: 'Confirm schema'}),
          ).not.toBeInTheDocument()
          expect(
            screen.queryByText(/Pick a schema to preview/),
          ).not.toBeInTheDocument()
          const header = card.querySelector<HTMLElement>('.MuiCardHeader-root')!
          const changeSchema = async () => {
            if (width < 600) {
              expect(
                screen.queryByRole('button', {name: 'Change Schema'}),
              ).not.toBeInTheDocument()
              await user.click(
                within(header).getByRole('button', {name: 'More options'}),
              )
              const menu = screen.getByRole('menu')
              expect(
                within(menu)
                  .getAllByRole('menuitem')
                  .map((item) => item.textContent),
              ).toEqual(['Change Schema', 'View JSON', 'View section schema'])
              await user.click(
                within(menu).getByRole('menuitem', {name: 'Change Schema'}),
              )
              await waitFor(() =>
                expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
              )
            } else {
              const button = within(header).getByRole('button', {
                name: 'Change Schema',
              })
              expect(button.closest('.MuiCardHeader-content')).not.toBeNull()
              await user.click(button)
            }
          }
          await changeSchema()
          expect(focusMocks.setIsBrowsingSubtype).toHaveBeenLastCalledWith(true)
          expect(focusMocks.handleSchemaMenuOpen).not.toHaveBeenCalled()

          focusMocks.hasEnteredData = true
          view.rerender(<EntryArchive />)
          await changeSchema()
          expect(focusMocks.setIsPendingBrowsing).toHaveBeenCalledWith(true)

          focusMocks.enabled = false
          view.rerender(<EntryArchive />)
          expect(
            screen.queryByRole('region', {name: 'Section schema'}),
          ).not.toBeInTheDocument()
          expect(
            screen.queryByRole('button', {name: 'Change Schema'}),
          ).not.toBeInTheDocument()
          view.unmount()
        })
    },
  )

  it('keeps the archive page structure while loading a subsection', () => {
    render(<EntryArchiveLoading />)

    expect(screen.getByTestId('page-actions')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    // the tree column is already in place, with its header
    expect(screen.getByTestId('archive-tree')).toHaveTextContent('Archive')
    const content = screen.getByTestId('archive-content')
    expect(content.querySelectorAll('.MuiSkeleton-root')).toHaveLength(3)
  })

  it.each(['metadata', 'results', 'data/general'])(
    'keeps navigation by the title and inspection at the right for %s',
    (path) => {
      vi.stubGlobal('matchMedia', createMatchMedia(1920))
      vi.mocked(useApi).mockReturnValue({} as never)
      vi.mocked(useAuth).mockReturnValue({user: undefined} as never)
      vi.mocked(useSelect).mockReturnValue({isPage: true} as never)
      vi.mocked(useParams).mockReturnValue({
        entryId: 'entryId',
        _splat: path,
      } as never)
      mockArchive({
        entryId: 'entryId',
        data: addDefinitions({
          metadata: {name: 'metadata'},
          results: {name: 'results'},
          data: {general: {name: 'general'}},
        }),
        clearArchives: false,
      })
      vi.mocked(useSchemaDrawer).mockReturnValue({openSchemaDrawer: vi.fn()})
      render(<EntryArchive />)
      const header = screen
        .getByRole('button', {name: 'View JSON'})
        .closest<HTMLElement>('.MuiCardHeader-root')!
      expect(
        within(header).getByRole('button', {name: 'Go to parent section'}),
      ).toBeInTheDocument()
      expect(
        within(header).getByRole('button', {name: 'View section schema'}),
      ).toBeInTheDocument()
      expect(
        within(header)
          .getByRole('button', {name: 'View JSON'})
          .closest('.MuiCardHeader-action'),
      ).not.toBeNull()
      expect(
        within(screen.getByTestId('page-actions')).queryByRole('button', {
          name: 'Go to parent section',
        }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', {name: 'Save'}),
      ).not.toBeInTheDocument()
    },
  )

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
    vi.mocked(useAuth).mockReturnValue({
      user: {profile: {sub: 'userId'}},
    } as never)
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
      data: addDefinitions({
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
      }),
      clearArchives: false,
    })
    vi.spyOn(useEntryModule, 'default').mockReturnValue({
      index: {
        entry_id: 'entryId',
        parser_name: 'parsers/archive',
        published: false,
        main_author: {user_id: 'userId'},
      },
      preview: false,
    } as never)

    render(<EntryArchive />)

    expect(screen.getByText('Complete schema')).toBeInTheDocument()
    expect(screen.getByText('1 quantity')).toBeInTheDocument()
    expect(screen.getByText('1 subsection')).toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'Save'})).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: /Undo \(/}),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: /Redo \(/}),
    ).not.toBeInTheDocument()
  })

  it('renders mobile layout with tree toggle in the action row and overflow menu in card header', () => {
    vi.stubGlobal('matchMedia', createMatchMedia(400))
    vi.mocked(useApi).mockReturnValue({} as never)
    vi.mocked(useAuth).mockReturnValue({user: undefined} as never)
    vi.mocked(useSelect).mockReturnValue({isPage: true} as never)
    vi.mocked(useParams).mockReturnValue({
      entryId: 'entryId',
      _splat: 'data',
    } as never)
    mockArchive({
      entryId: 'entryId',
      data: addDefinitions({data: {name: 'data'}}),
      clearArchives: false,
    })
    vi.mocked(useSchemaDrawer).mockReturnValue({openSchemaDrawer: vi.fn()})

    render(
      <ThemeProvider theme={createTheme(lightTheme)}>
        <EntryArchive />
      </ThemeProvider>,
    )

    // Tree toggle button is rendered in the top actions row alongside the title
    expect(
      screen.getByRole('button', {name: 'Expand archive tree'}),
    ).toBeInTheDocument()
    expect(screen.getByText('Entry Archive')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'View options'}),
    ).toBeInTheDocument()

    // Section card header does NOT contain the tree toggle
    const cardHeader = screen
      .getByRole('button', {name: 'Go to parent section'})
      .closest<HTMLElement>('.MuiCardHeader-root')!
    expect(
      within(cardHeader).queryByRole('button', {name: 'Expand archive tree'}),
    ).not.toBeInTheDocument()

    // Inspection buttons are collapsed into More options menu on mobile
    expect(
      within(cardHeader).queryByRole('button', {name: 'View JSON'}),
    ).not.toBeInTheDocument()
    expect(
      within(cardHeader).queryByRole('button', {name: 'View section schema'}),
    ).not.toBeInTheDocument()
    expect(
      within(cardHeader).getByRole('button', {name: 'More options'}),
    ).toBeInTheDocument()
  })
})
