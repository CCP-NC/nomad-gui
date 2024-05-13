import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import EntryEditor from './EntryEditor'
import UploadMetadataEditor from './UploadMetadataEditor'

describe('UploadMetadataEditor', () => {
  it('renders with name and id', () => {
    vi.mock('../routing/useRouteData', () => ({
      default: vi.fn().mockReturnValue({
        upload_id: 'test_name',
        upload_name: 'test_id',
      }),
    }))

    render(
      <EntryEditor>
        <UploadMetadataEditor />
      </EntryEditor>,
    )

    expect(screen.getByText('test_name')).toBeInTheDocument()
    expect(screen.getByText('test_id')).toBeInTheDocument()
  })
})
