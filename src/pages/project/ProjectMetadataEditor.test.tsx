import {render, screen} from '@testing-library/react'

import ProjectMetadataEditor from './ProjectMetadataEditor'

describe('ProjectMetadataEditor', () => {
  it('renders with name and id', async () => {
    render(
      <ProjectMetadataEditor
        data={{
          upload_id: 'test-id',
          upload_name: 'test-name',
          main_author: {name: 'test-main-author'},
          coauthors: [{name: 'test-coauthor'}],
        }}
      />,
    )

    expect(screen.getByText('test-name')).toBeInTheDocument()
    expect(screen.getByText(/test-main-author/)).toBeInTheDocument()
    expect(screen.getByText(/test-coauthor/)).toBeInTheDocument()
  })

  it('renders nothing if no project data is available', () => {
    render(<ProjectMetadataEditor />)

    expect(screen.queryByText('test-name')).not.toBeInTheDocument()
  })
})
