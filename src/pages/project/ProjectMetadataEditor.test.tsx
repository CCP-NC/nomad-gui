import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import * as useRouteData from '../../components/routing/useRouteData'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import ProjectMetadataEditor from './ProjectMetadataEditor'

describe('ProjectMetadataEditor', () => {
  const useAvailableRouteData = vi.spyOn(useRouteData, 'useAvailableRouteData')

  it('renders with name and id', async () => {
    useAvailableRouteData.mockReturnValue({
      upload_id: 'test-id',
      upload_name: 'test-name',
      main_author: {name: 'test-main-author'},
      coauthors: [{name: 'test-coauthor'}],
    } as ProjectResponse)

    render(<ProjectMetadataEditor />)

    expect(screen.getByText('test-name')).toBeInTheDocument()
    expect(screen.getByText(/test-main-author/)).toBeInTheDocument()
    expect(screen.getByText(/test-coauthor/)).toBeInTheDocument()
  })

  it('renders nothing if no project data is available', () => {
    useAvailableRouteData.mockReturnValue(undefined)
    render(<ProjectMetadataEditor />)

    expect(screen.queryByText('test-name')).not.toBeInTheDocument()
  })
})
