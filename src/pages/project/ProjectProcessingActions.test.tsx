import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, test, vi} from 'vitest'

import ProjectProcessingActions from './ProjectProcessingActions'

const useApi = vi.hoisted(() => vi.fn())
vi.mock('../../hooks/useApi', () => ({
  // eslint-disable-next-line react-hooks/rules-of-hooks
  default: () => useApi(),
}))
const reload = vi.fn()
const useReload = vi.hoisted(() => () => reload)
vi.mock('../../components/routing/useReload', () => ({
  useReload: useReload,
}))
const raiseError = vi.fn()
vi.mock('../../legacy/components/errors', () => ({
  useErrors: () => ({
    raiseError,
  }),
}))

describe('ProjectProcessingActions', () => {
  const projectBase = {
    projectId: 'test_upload_id',
    processRunning: false,
    isLoading: false,
  }

  test('renders correct buttons', () => {
    render(<ProjectProcessingActions {...projectBase} />)
    expect(screen.getByTestId('project-reprocess-action')).toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('button can be disabled', () => {
    render(<ProjectProcessingActions {...projectBase} disabled={true} />)
    expect(screen.getByTestId('project-reprocess-action')).toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('reprocess is disabled when processing is running', () => {
    render(<ProjectProcessingActions {...projectBase} processRunning />)
    expect(
      screen.queryByTestId('project-reprocess-action'),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).toBeInTheDocument()
  })

  test('stop is not shown when processing is not running', () => {
    render(<ProjectProcessingActions {...projectBase} processRunning={false} />)
    expect(screen.getByTestId('project-reprocess-action')).not.toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('buttons are disabled when api is loading', () => {
    render(<ProjectProcessingActions {...projectBase} isLoading={true} />)
    expect(screen.getByTestId('project-reprocess-action')).toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('calls reprocess api on click', async () => {
    const post = vi.fn(() => Promise.resolve())
    useApi.mockReturnValue({post})
    render(<ProjectProcessingActions {...projectBase} />)
    fireEvent.click(screen.getByTestId('project-reprocess-action'))
    expect(post).toHaveBeenCalledWith('/uploads/test_upload_id/action/process')
    await vi.waitFor(() => expect(reload).toHaveBeenCalled())
  })

  test('calls stop processing api on click', async () => {
    const post = vi.fn(() => Promise.resolve())
    useApi.mockReturnValue({post})
    render(<ProjectProcessingActions {...projectBase} processRunning />)
    fireEvent.click(screen.getByTestId('project-stop-processing-action'))
    expect(post).toHaveBeenCalledWith(
      '/uploads/test_upload_id/action/stop-processing',
    )
    await vi.waitFor(() => expect(reload).toHaveBeenCalled())
  })

  test('raises error on failure', async () => {
    const post = vi.fn(() => Promise.reject('error'))
    useApi.mockReturnValue({post})
    render(<ProjectProcessingActions {...projectBase} />)
    fireEvent.click(screen.getByTestId('project-reprocess-action'))
    await new Promise((resolve) => setTimeout(resolve, 0)) // wait for promise to resolve
    expect(raiseError).toHaveBeenCalledWith('error')
  })
})
