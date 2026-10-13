import {screen, waitFor} from '@testing-library/react'
import {Provider, createStore} from 'jotai'
import {expect, it, vi} from 'vitest'

import {Property, Section, metainfoDataTypePackage} from '../../utils/metainfo'
import {renderWithRouter} from '../../utils/test.helper'
import SubSectionValue from '../archive/SubSectionValue'
import {addDefinitions} from '../archive/archive.helper'
import {ArchiveProperty, useArchiveProperty} from '../archive/useArchive'
import {pendingSectionCreationFocusAtom} from './sectionCreationFocus'

vi.mock('../archive/useArchive', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../archive/useArchive')>()),
  useArchiveProperty: vi.fn(),
}))
vi.mock('../archive/useSubSectionPath', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../archive/useSubSectionPath')>()),
  default: vi.fn((property: string) => property),
}))
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useParams: () => ({projectId: 'test-project'}),
}))
vi.mock('../../api/mutations', () => ({
  useFileUpload: () => ({mutateAsync: vi.fn()}),
}))
vi.mock('../project/useProjectAutoReprocess', () => ({
  useProjectAutoReprocess: () => [false, vi.fn()] as const,
}))
vi.mock('../project/SelectFileFromProjectDialog', () => ({default: () => null}))
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: vi.fn()}),
}))
vi.mock('../../pages/entry/EntryContext', () => ({
  default: () => ({index: {entry: {mainfile_path: 'entry.archive.json'}}}),
}))

it('focuses the visible file-reference editor rather than its hidden upload input', async () => {
  const data = addDefinitions({file: ''})
  const definition = data.m_def as Section
  definition.all_quantities.file.type = {
    type_kind: 'custom',
    type_data: `${metainfoDataTypePackage}.File`,
  }
  vi.mocked(useArchiveProperty).mockImplementation(
    (path: string) =>
      ({
        value: data.file,
        loading: false,
        change: vi.fn(),
        getDefinition: () => definition.all_properties.file,
        resolveRef: vi.fn(),
        path,
      }) as unknown as ArchiveProperty<unknown, Property>,
  )
  const store = createStore()
  store.set(pendingSectionCreationFocusAtom, 'new-section')
  await renderWithRouter(
    <Provider store={store}>
      <SubSectionValue
        definition={definition}
        value={data}
        path='new-section'
        editable
        writable
      />
    </Provider>,
  )

  const field = screen.getByRole('textbox')
  await waitFor(() => expect(field).toHaveFocus())
  expect(store.get(pendingSectionCreationFocusAtom)).toBeNull()
})
