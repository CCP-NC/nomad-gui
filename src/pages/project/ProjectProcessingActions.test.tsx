import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, test, vi} from 'vitest'

import * as mutations from '../../api/mutations'
import ProjectProcessingActions from './ProjectProcessingActions'

const mockProcessMutate = vi.fn()
const mockStopProcessingMutate = vi.fn()

vi.spyOn(mutations, 'useProjectProcess').mockReturnValue({
  mutate: mockProcessMutate,
  isPending: false,
} as unknown as ReturnType<typeof mutations.useProjectProcess>)

vi.spyOn(mutations, 'useProjectStopProcessing').mockReturnValue({
  mutate: mockStopProcessingMutate,
  isPending: false,
} as unknown as ReturnType<typeof mutations.useProjectStopProcessing>)

const raiseError = vi.fn()
vi.mock('../../legacy/components/errors', () => ({
  useErrors: () => ({
    raiseError,
  }),
}))

const queryClient = new QueryClient()

const renderComponent = (
  props: Parameters<typeof ProjectProcessingActions>[0],
) =>
  render(
    <QueryClientProvider client={queryClient}>
      <ProjectProcessingActions {...props} />
    </QueryClientProvider>,
  )

describe('ProjectProcessingActions', () => {
  const projectBase = {
    projectId: 'test_upload_id',
    processRunning: false,
  }

  test('renders correct buttons', () => {
    renderComponent(projectBase)
    expect(screen.getByTestId('project-reprocess-action')).toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('button can be disabled', () => {
    renderComponent({...projectBase, disabled: true})
    expect(screen.getByTestId('project-reprocess-action')).toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('reprocess is disabled when processing is running', () => {
    renderComponent({...projectBase, processRunning: true})
    expect(
      screen.queryByTestId('project-reprocess-action'),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).toBeInTheDocument()
  })

  test('stop is not shown when processing is not running', () => {
    renderComponent({...projectBase, processRunning: false})
    expect(screen.getByTestId('project-reprocess-action')).not.toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('buttons are disabled when mutation is pending', () => {
    vi.spyOn(mutations, 'useProjectProcess').mockReturnValue({
      mutate: mockProcessMutate,
      isPending: true,
    } as unknown as ReturnType<typeof mutations.useProjectProcess>)

    renderComponent(projectBase)
    expect(screen.getByTestId('project-reprocess-action')).toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()

    // Reset mock
    vi.spyOn(mutations, 'useProjectProcess').mockReturnValue({
      mutate: mockProcessMutate,
      isPending: false,
    } as unknown as ReturnType<typeof mutations.useProjectProcess>)
  })

  test('calls reprocess mutation on click', () => {
    renderComponent(projectBase)
    fireEvent.click(screen.getByTestId('project-reprocess-action'))
    expect(mockProcessMutate).toHaveBeenCalledWith(undefined, {
      onError: raiseError,
    })
  })

  test('calls stop processing mutation on click', () => {
    renderComponent({...projectBase, processRunning: true})
    fireEvent.click(screen.getByTestId('project-stop-processing-action'))
    expect(mockStopProcessingMutate).toHaveBeenCalledWith(undefined, {
      onError: raiseError,
    })
  })
})
