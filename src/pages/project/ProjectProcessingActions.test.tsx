import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, test, vi} from 'vitest'

import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import ProjectProcessingActions from './ProjectProcessingActions'

const useApi = vi.fn()
const useIsApiLoading = vi.fn()
vi.mock('../../hooks/useApi', () => ({
  // eslint-disable-next-line react-hooks/rules-of-hooks
  default: () => useApi(),
  useIsApiLoading: () => useIsApiLoading(),
}))

vi.mock('../../components/routing/useRoute', async (importOriginal) => {
  const actual =
    (await importOriginal()) as typeof import('../../components/routing/useRoute')
  return {
    ...actual,
    default: () => ({
      reload: vi.fn(),
    }),
  }
})

const raiseError = vi.fn()
vi.mock('../../legacy/components/errors', () => ({
  useErrors: () => ({
    raiseError,
  }),
}))

describe('ProjectProcessingActions', () => {
  const projectBase: ProjectResponse = {
    upload_id: 'test_upload_id',
    published: false,
    process_running: false,
  }

  test('renders correct buttons', () => {
    useIsApiLoading.mockReturnValue([false])
    render(<ProjectProcessingActions project={projectBase} />)
    expect(screen.getByTestId('project-reprocess-action')).toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('button is disabled when project is published', () => {
    useIsApiLoading.mockReturnValue([false])
    const project = {...projectBase, published: true}
    render(<ProjectProcessingActions project={project} />)
    expect(screen.getByTestId('project-reprocess-action')).toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('reprocess is disabled when processing is running', () => {
    useIsApiLoading.mockReturnValue([false])
    const project = {...projectBase, process_running: true}
    render(<ProjectProcessingActions project={project} />)
    expect(
      screen.queryByTestId('project-reprocess-action'),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).toBeInTheDocument()
  })

  test('stop is not shown when processing is not running', () => {
    useIsApiLoading.mockReturnValue([false])
    const project = {...projectBase, process_running: false}
    render(<ProjectProcessingActions project={project} />)
    expect(screen.getByTestId('project-reprocess-action')).not.toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('buttons are disabled when api is loading', () => {
    useIsApiLoading.mockReturnValue([true])
    render(<ProjectProcessingActions project={projectBase} />)
    expect(screen.getByTestId('project-reprocess-action')).toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('calls reprocess api on click', () => {
    useIsApiLoading.mockReturnValue([false])
    const post = vi.fn(() => Promise.resolve())
    useApi.mockReturnValue({post})
    render(<ProjectProcessingActions project={projectBase} />)
    fireEvent.click(screen.getByTestId('project-reprocess-action'))
    expect(post).toHaveBeenCalledWith('/uploads/test_upload_id/action/process')
  })

  test('calls stop processing api on click', () => {
    useIsApiLoading.mockReturnValue([false])
    const post = vi.fn(() => Promise.resolve())
    useApi.mockReturnValue({post})
    const project = {...projectBase, process_running: true}
    render(<ProjectProcessingActions project={project} />)
    fireEvent.click(screen.getByTestId('project-stop-processing-action'))
    expect(post).toHaveBeenCalledWith(
      '/uploads/test_upload_id/action/stop-processing',
    )
  })

  test('raises error on failure', async () => {
    useIsApiLoading.mockReturnValue([false])
    const post = vi.fn(() => Promise.reject('error'))
    useApi.mockReturnValue({post})
    render(<ProjectProcessingActions project={projectBase} />)
    fireEvent.click(screen.getByTestId('project-reprocess-action'))
    await new Promise((resolve) => setTimeout(resolve, 0)) // wait for promise to resolve
    expect(raiseError).toHaveBeenCalledWith('error')
  })
})
