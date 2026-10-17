import {beforeEach, describe, expect, it, vi} from 'vitest'

import {render, screen, waitFor} from '../../utils/test.helper'
import ProjectBreadcrumbLabel from './ProjectBreadcrumbLabel'

const mocks = vi.hoisted(() => ({
  graph: vi.fn(),
}))

vi.mock('../../api/useApi', () => ({
  default: () => ({graph: mocks.graph}),
}))

const projectId = 'T-mnnUJRTCucbelmnXRP-Q'

function graphResponse(uploadName?: string) {
  return {
    uploads: {
      [projectId]: {
        upload_id: projectId,
        upload_name: uploadName,
      },
    },
  }
}

describe('ProjectBreadcrumbLabel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows a skeleton while the project query is pending', () => {
    mocks.graph.mockReturnValue(new Promise(() => {}))

    const {container} = render(<ProjectBreadcrumbLabel projectId={projectId} />)

    expect(container.querySelector('.MuiSkeleton-root')).toBeInTheDocument()
    expect(screen.queryByText(projectId)).not.toBeInTheDocument()
  })

  it('shows the project name when the query succeeds', async () => {
    mocks.graph.mockResolvedValue(graphResponse('My project'))

    render(<ProjectBreadcrumbLabel projectId={projectId} />)

    expect(await screen.findByText('My project')).toBeInTheDocument()
    expect(screen.queryByText(projectId)).not.toBeInTheDocument()
  })

  it('falls back to the "Unknown Project Name" when the query fails', async () => {
    mocks.graph.mockRejectedValue(new Error('failed'))

    const {container} = render(<ProjectBreadcrumbLabel projectId={projectId} />)

    expect(await screen.findByText('Unknown Project Name')).toBeInTheDocument()
    await waitFor(() => {
      expect(
        container.querySelector('.MuiSkeleton-root'),
      ).not.toBeInTheDocument()
    })
  })

  it.each([undefined, ''])(
    'falls back to the "Unnamed Project" when upload_name is %s',
    async (uploadName) => {
      mocks.graph.mockResolvedValue(graphResponse(uploadName))

      render(<ProjectBreadcrumbLabel projectId={projectId} />)

      expect(await screen.findByText('Unnamed Project')).toBeInTheDocument()
    },
  )
})
