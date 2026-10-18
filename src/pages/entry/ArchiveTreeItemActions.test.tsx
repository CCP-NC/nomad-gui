import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {queryKeys} from '../../api/queryKeys'
import {
  addDefinitions,
  mockArchive,
} from '../../components/archive/archive.helper'
import {ArchiveTreeItem} from '../../components/archive/archiveOutline'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section} from '../../utils/metainfo'
import ArchiveTreeItemActions, {
  canEditSubSection,
} from './ArchiveTreeItemActions'

const navigate = vi.fn()
vi.mock('@tanstack/react-router', () => ({useNavigate: () => navigate}))
vi.mock('../../api/useApi', () => ({default: () => ({})}))

const isEditable = (archivePath: string) => archivePath.startsWith('data')

function setup() {
  const processed = addDefinitions({
    data: {
      items: [{name: 'a'}, {name: 'b'}, {name: 'c'}],
      single: {name: 'single'},
    },
    metadata: {info: {name: 'info'}},
  } as MSectionResponse)
  const archive = mockArchive({data: processed})
  archive.sourceArchive = structuredClone(processed)
  return archive
}

function item(id: string, kind: ArchiveTreeItem['kind']): ArchiveTreeItem {
  return {id, kind, m_is: 'Directory', label: id, href: ''}
}

function renderActions(
  treeItem: ArchiveTreeItem,
  {path = 'data', writable = true} = {},
) {
  const queryClient = new QueryClient()
  // the sections were loaded before, nothing is fetched
  for (const loaded of ['data', 'data/items']) {
    queryClient.setQueryData(queryKeys.archive.detail('entryId', loaded), {
      entryId: 'entryId',
      path: loaded,
    })
  }
  return render(
    <QueryClientProvider client={queryClient}>
      <ArchiveTreeItemActions
        item={treeItem}
        entryId='entryId'
        path={path}
        basePath='/archive'
        writable={writable}
        isEditable={isEditable}
      />
    </QueryClientProvider>,
  )
}

describe('ArchiveTreeItemActions', () => {
  beforeEach(() => navigate.mockClear())

  it('adds an item to a repeating subsection and shows it', async () => {
    const archive = setup()
    renderActions(item('data/items', 'list'))

    fireEvent.click(screen.getByRole('button', {name: 'Add section'}))

    await waitFor(() =>
      expect(archive.getValue<unknown[]>('data/items')).toHaveLength(4),
    )
    expect(navigate).toHaveBeenCalledWith({to: '/archive/data/items/3'})
    expect(archive.changeStack).toHaveLength(1)
    expect(archive.changeStack[0]).toMatchObject({
      path: 'data/items/3',
      action: 'upsert',
    })
  })

  it('removes an item and keeps showing the displayed item', async () => {
    const archive = setup()
    renderActions(item('data/items/0', 'section'), {path: 'data/items/2'})

    fireEvent.click(screen.getByRole('button', {name: 'Remove section'}))

    await waitFor(() =>
      expect(archive.getValue<unknown[]>('data/items')).toHaveLength(2),
    )
    expect(archive.getValue('data/items/0/name')).toBe('b')
    // the displayed item moved up
    expect(navigate).toHaveBeenCalledWith({to: '/archive/data/items/1'})
  })

  it('adds to and removes from the list of an only item', async () => {
    const archive = setup()
    // the only item of a list is shown in place of the list
    const onlyItem = {...item('data/items/0', 'section'), onlyItem: true}
    const {unmount} = renderActions(onlyItem, {path: 'data/items/0'})
    expect(
      screen.getByTestId('tree-data/items-add-subsection-button'),
    ).toBeInTheDocument()
    expect(
      screen.getByTestId('tree-data/items/0-remove-subsection-button'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', {name: 'Add section'}))
    await waitFor(() =>
      expect(archive.getValue<unknown[]>('data/items')).toHaveLength(4),
    )
    expect(navigate).toHaveBeenCalledWith({to: '/archive/data/items/3'})
    unmount()

    navigate.mockClear()
    renderActions(onlyItem, {path: 'data/items/0'})
    fireEvent.click(screen.getByRole('button', {name: 'Remove section'}))
    await waitFor(() =>
      expect(archive.getValue<unknown[]>('data/items')).toHaveLength(3),
    )
    expect(navigate).toHaveBeenCalledWith({to: '/archive/data'})
  })

  it('leaves a removed section', async () => {
    const archive = setup()
    renderActions(item('data/single', 'section'), {path: 'data/single'})

    fireEvent.click(screen.getByRole('button', {name: 'Remove section'}))

    await waitFor(() => expect(archive.getValue('data/single')).toBeUndefined())
    expect(navigate).toHaveBeenCalledWith({to: '/archive/data'})
  })

  it('does not navigate when another section is displayed', async () => {
    const archive = setup()
    renderActions(item('data/items/2', 'section'), {path: 'data/items/0'})

    fireEvent.click(screen.getByRole('button', {name: 'Remove section'}))

    await waitFor(() =>
      expect(archive.getValue<unknown[]>('data/items')).toHaveLength(2),
    )
    expect(navigate).not.toHaveBeenCalled()
  })

  it('offers no actions where the archive page offers none', () => {
    const archive = setup()
    // only sections below `data` are editable
    expect(canEditSubSection(archive, 'metadata/info', true, isEditable)).toBe(
      false,
    )
    // the root section is not editable, `data` cannot be removed
    expect(canEditSubSection(archive, 'data', true, isEditable)).toBe(false)
    // the entry cannot be written
    expect(canEditSubSection(archive, 'data/items', false, isEditable)).toBe(
      false,
    )
    expect(canEditSubSection(archive, 'data/items', true, isEditable)).toBe(
      true,
    )
    expect(canEditSubSection(archive, 'data/single', true, isEditable)).toBe(
      true,
    )

    // the schema hides the subsection
    const definition = (archive.archive.data as MSectionResponse)
      .m_def as Section
    definition.m_annotations = {eln: [{hide: ['single']}]}
    const raw = (archive.sourceArchive.data as MSectionResponse)
      .m_def as Section
    raw.m_annotations = {eln: [{hide: ['single']}]}
    expect(canEditSubSection(archive, 'data/single', true, isEditable)).toBe(
      false,
    )
    expect(canEditSubSection(archive, 'data/items', true, isEditable)).toBe(
      true,
    )

    const {container} = renderActions(item('metadata/info', 'section'))
    expect(container).toBeEmptyDOMElement()
  })
})
