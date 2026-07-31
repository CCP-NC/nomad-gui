import {screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import useApi from '../../../api/useApi'
import {render} from '../../../utils/test.helper'
import {addDefinitions} from '../../archive/archive.helper'
import {allArchives} from '../../archive/useArchive'
import ReferencePreviewDrawer from './ReferencePreviewDrawer'

vi.mock('../../../api/useApi')
vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<typeof import('@tanstack/react-router')>(
    '@tanstack/react-router',
  )
  return {
    ...actual,
    // The "Open full page" link needs a router context that this component
    // level test does not provide.
    Link: ({
      to,
      children,
      ...props
    }: {
      to: string
      children: React.ReactNode
    }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  }
})

const entryId = 'referenced-entry'
const uploadId = 'referenced-upload'
const fullPageUrl = `/projects/${uploadId}/entries/${entryId}/archive/data`

const archiveResponse = {
  entries: {
    [entryId]: {
      archive: addDefinitions({data: {name: 'Referenced sample'}}),
    },
  },
}

describe('ReferencePreviewDrawer', () => {
  const mockApi = {
    get: vi.fn(),
    graph: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    allArchives.clear()
    mockApi.get.mockResolvedValue({
      data: {
        entry_id: entryId,
        upload_id: uploadId,
        mainfile: 'test.archive.json',
      },
    })
    mockApi.graph.mockResolvedValue(archiveResponse)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.mocked(useApi).mockReturnValue(mockApi as any)
  })

  it('previews the referenced section with the archive editor', async () => {
    render(
      <ReferencePreviewDrawer
        open
        onClose={vi.fn()}
        entity='section'
        entryId={entryId}
        path='/data'
        fullPageUrl={fullPageUrl}
      />,
    )

    expect(await screen.findByText('Referenced sample')).toBeInTheDocument()
    // The referenced section is read-only in the preview.
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('links to the original value', async () => {
    render(
      <ReferencePreviewDrawer
        open
        onClose={vi.fn()}
        entity='section'
        entryId={entryId}
        path='/data'
        fullPageUrl={fullPageUrl}
      />,
    )

    const link = await screen.findByRole('link', {name: 'Open full page'})
    expect(link).toHaveAttribute('href', fullPageUrl)
  })

  it('renders given children instead of the section preview', async () => {
    render(
      <ReferencePreviewDrawer
        open
        onClose={vi.fn()}
        entity='file'
        title='test.txt'
        fullPageUrl='/projects/upload/files/test.txt'
      >
        <div>file preview</div>
      </ReferencePreviewDrawer>,
    )

    expect(await screen.findByText('file preview')).toBeInTheDocument()
    expect(screen.getByText('test.txt')).toBeInTheDocument()
    expect(mockApi.graph).not.toHaveBeenCalled()
  })

  it('does not render the preview while closed', () => {
    render(
      <ReferencePreviewDrawer
        open={false}
        onClose={vi.fn()}
        entity='section'
        entryId={entryId}
        path='/data'
        fullPageUrl={fullPageUrl}
      />,
    )

    expect(screen.queryByRole('link', {name: 'Open full page'})).toBeNull()
    expect(mockApi.graph).not.toHaveBeenCalled()
  })
})
