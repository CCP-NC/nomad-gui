import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import * as useRouteData from '../../components/routing/useRouteData'
import {UploadResponse} from '../../models/graphResponseModels'
import UploadMetadataEditor from './UploadMetadataEditor'

describe('UploadMetadataEditor', () => {
  const useAvailableRouteData = vi.spyOn(useRouteData, 'useAvailableRouteData')

  it('renders with name and id', async () => {
    useAvailableRouteData.mockReturnValue({
      upload_id: 'test-id',
      upload_name: 'test-name',
      main_author: {name: 'test-main-author'},
      coauthors: [{name: 'test-coauthor'}],
    } as UploadResponse)

    render(<UploadMetadataEditor />)

    expect(screen.getByText('test-name')).toBeInTheDocument()
    expect(screen.getByText('test-id')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', {name: 'expand'}))
    expect(screen.getByText(/test-main-author/)).toBeInTheDocument()
    expect(screen.getByText(/test-coauthor/)).toBeInTheDocument()
  })

  it('renders nothing if no upload data is available', () => {
    useAvailableRouteData.mockReturnValue(undefined)
    render(<UploadMetadataEditor />)

    expect(screen.queryByText('test-name')).not.toBeInTheDocument()
  })
})
