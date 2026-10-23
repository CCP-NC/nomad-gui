import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {useSearch} from '@tanstack/react-router'
import {fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {ReactNode} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {queryKeys} from '../../api/queryKeys'
import useApi from '../../api/useApi'
import {
  addDefinitions,
  mockArchive,
} from '../../components/archive/archive.helper'
import {allArchives} from '../../components/archive/useArchive'
import {LayoutItem} from '../../components/layout/Layout'
import {usePermissions} from '../../hooks/usePermissions'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section} from '../../utils/metainfo'
import {createMatchMedia} from '../../utils/test.helper'
import * as entryModule from './EntryContext'
import EntryOverview from './EntryOverview'

const saveChanges = vi.hoisted(() => vi.fn(async () => undefined))

vi.mock('@tanstack/react-router', () => ({
  Link: ({children, to}: {children: ReactNode; to: string}) => (
    <a href={to}>{children}</a>
  ),
  useParams: () => ({entryId: 'entryId'}),
  useSearch: vi.fn(() => ({})),
  useNavigate: () => vi.fn(),
}))
vi.mock('../../api/useApi')
vi.mock('../../api/mutations', async (original) => ({
  ...(await original<typeof import('../../api/mutations')>()),
  useArchiveEdit: () => ({mutateAsync: saveChanges, isPending: false}),
}))
vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: vi.fn(), showError: vi.fn()}),
}))
vi.mock('../../hooks/usePermissions', () => ({
  usePermissions: vi.fn(() => ({canWrite: true})),
}))
vi.mock('../../components/userStorage/useUserStorage', () => ({
  useUserStorage: () => [false, vi.fn(), vi.fn(), true],
}))
vi.mock('./EntryDetailsPanel', () => ({default: () => null}))
vi.mock('./EntryDataEditorDevTools', () => ({default: () => null}))
vi.mock('../../components/archive/QuantityValue', () => ({
  default: ({
    value,
    onChange,
    editable,
  }: {
    value: string
    onChange?: (value: string) => void
    editable?: boolean
  }) => (
    <input
      aria-label='Entry value'
      value={value}
      readOnly={!editable}
      onChange={(event) => onChange?.(event.target.value)}
    />
  ),
}))

afterEach(() => {
  allArchives.clear()
  vi.mocked(useSearch).mockReturnValue({} as never)
  vi.mocked(usePermissions).mockReturnValue({canWrite: true} as never)
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

const dataCard: LayoutItem = {
  type: 'sub_section',
  property: 'data',
  title: 'Data',
  editable: true,
}

function setup(child: LayoutItem, width = 1920) {
  vi.stubGlobal('matchMedia', createMatchMedia(width))
  vi.mocked(useApi).mockReturnValue({} as never)
  const data = addDefinitions({data: {name: 'before'}})
  const definition = (data.data as MSectionResponse).m_def as Section
  definition.all_quantities.name.m_annotations = {
    eln: [{component: 'StringEditQuantity'}],
  }
  const archive = mockArchive({data})
  vi.spyOn(archive, 'hasRequestBeenMade').mockReturnValue(true)
  const entry = {
    index: {entry_id: 'entryId', parser_name: 'parsers/archive'},
    layout: {id: 'test', overview: {type: 'container', children: [child]}},
    matchingLayouts: [],
    setLayout: vi.fn(),
    preview: false,
  } as unknown as entryModule.EntryContextProps
  vi.spyOn(entryModule, 'default').mockReturnValue(entry)
  const client = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  })
  const page = () => (
    <QueryClientProvider client={client}>
      <EntryOverview />
    </QueryClientProvider>
  )
  const view = render(page())
  return {archive, client, entry, rerender: () => view.rerender(page())}
}

describe('Entry overview edit controls', () => {
  it.each([390, 1920])(
    'keeps one working Save button in the Data header at %spx',
    async (width) => {
      const user = userEvent.setup()
      const {rerender} = setup(dataCard, width)
      expect(screen.getAllByRole('button', {name: 'Save'})).toHaveLength(1)
      expect(screen.getByRole('button', {name: 'Save'})).toBeDisabled()

      fireEvent.change(screen.getByRole('textbox', {name: 'Entry value'}), {
        target: {value: 'analysis'},
      })
      rerender()

      const save = screen.getByRole('button', {name: 'Save'})
      expect(save.closest('.MuiCardHeader-root')).not.toBeNull()
      expect(save).toBeEnabled()
      await user.click(save)
      expect(saveChanges).toHaveBeenCalledWith([
        expect.objectContaining({path: 'data/name', new_value: 'analysis'}),
      ])
    },
  )

  it.each([{entry_type: 'Schema'}, {quantities: ['definitions']}])(
    'hides edit controls for a writable schema package identified by %j',
    (schemaIndex) => {
      const {client, entry, rerender} = setup(dataCard)
      client.setQueryData(queryKeys.schemaPackage.detail('entryId'), {
        definitions: {name: 'Custom schema', section_definitions: []},
      })
      entry.index = {...entry.index, ...schemaIndex}
      rerender()

      expect(screen.getByText('Schema definitions')).toBeInTheDocument()
      expect(screen.getByText('Custom schema')).toBeInTheDocument()
      expect(
        screen.queryByRole('button', {name: 'Save'}),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', {name: /Undo \(/}),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', {name: /Redo \(/}),
      ).not.toBeInTheDocument()
    },
  )

  it('saves edits from a custom quantity layout without a Data card', async () => {
    const user = userEvent.setup()
    const {archive} = setup({
      type: 'quantity',
      property: 'data/name',
      editable: true,
    })
    fireEvent.change(screen.getByRole('textbox', {name: 'Entry value'}), {
      target: {value: 'after'},
    })
    expect(archive.changeStack).toHaveLength(1)
    const save = screen.getAllByRole('button', {name: 'Save'})[0]
    expect(save).toBeEnabled()
    await user.click(save)
    expect(saveChanges).toHaveBeenCalledWith([
      expect.objectContaining({path: 'data/name', new_value: 'after'}),
    ])
  })

  it('moves controls between the Data header and toolbar as the layout changes', () => {
    const {entry, rerender} = setup(dataCard)
    expect(screen.getAllByRole('button', {name: 'Save'})).toHaveLength(1)
    expect(
      screen.getByRole('button', {name: 'Save'}).closest('.MuiCardHeader-root'),
    ).not.toBeNull()

    entry.layout = {
      ...entry.layout,
      overview: {
        type: 'container',
        children: [{type: 'quantity', property: 'data/name', editable: true}],
      },
    }
    rerender()
    expect(screen.getAllByRole('button', {name: 'Save'})[0]).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('button', {name: 'Save'})[0]
        .closest('.MuiCardHeader-root'),
    ).toBeNull()

    entry.layout = {
      ...entry.layout,
      overview: {type: 'container', children: [dataCard]},
    }
    rerender()
    expect(screen.getAllByRole('button', {name: 'Save'})).toHaveLength(1)
    expect(
      screen.getByRole('button', {name: 'Save'}).closest('.MuiCardHeader-root'),
    ).not.toBeNull()
  })

  it('keeps Save and Undo usable in Preview with pending edits', async () => {
    const user = userEvent.setup()
    const {archive, entry, rerender} = setup(dataCard)
    fireEvent.change(screen.getByRole('textbox', {name: 'Entry value'}), {
      target: {value: 'after'},
    })
    vi.mocked(useSearch).mockReturnValue({preview: true} as never)
    entry.preview = true
    rerender()

    expect(screen.getByRole('textbox', {name: 'Entry value'})).toHaveAttribute(
      'readonly',
    )
    expect(screen.getAllByRole('button', {name: 'Save'})).toHaveLength(1)
    expect(screen.getByRole('button', {name: 'Save'})).toBeEnabled()
    await user.click(screen.getByRole('button', {name: /Undo \(/}))
    expect(archive.changeStack).toHaveLength(0)
    expect(screen.getByRole('button', {name: 'Save'})).toBeDisabled()
    await user.click(screen.getByRole('button', {name: /Redo \(/}))
    expect(screen.getByRole('button', {name: 'Save'})).toBeEnabled()
    await user.click(screen.getByRole('button', {name: 'Save'}))
    expect(saveChanges).toHaveBeenCalledTimes(1)
  })

  it('does not offer editing controls on a read-only entry', () => {
    vi.mocked(usePermissions).mockReturnValue({canWrite: false} as never)
    setup(dataCard)
    expect(screen.queryByRole('button', {name: 'Save'})).not.toBeInTheDocument()
  })
})
