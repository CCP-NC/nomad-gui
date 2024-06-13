import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {UploadResponse} from '../../models/responseModels'
import EditorContext from './EditorContext'
import UploadMetadataEditor from './UploadMetadataEditor'

describe('UploadMetadataEditor', () => {
  it('renders with name and id', async () => {
    vi.mock('../routing/useRouteData', () => ({
      default: vi.fn().mockReturnValue({
        upload_id: 'test-id',
        upload_name: 'test-name',
        main_author: {name: 'test-main-author'},
        coauthors: [{name: 'test-coauthor'}],
      } as UploadResponse),
    }))

    render(
      <EditorContext>
        <UploadMetadataEditor />
      </EditorContext>,
    )

    expect(screen.getByText('test-name')).toBeInTheDocument()
    expect(screen.getByText('test-id')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: 'expand'}))
    expect(screen.getByText(/test-main-author/)).toBeInTheDocument()
    expect(screen.getByText(/test-coauthor/)).toBeInTheDocument()
  })
})
