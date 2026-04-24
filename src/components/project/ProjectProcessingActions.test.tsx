import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen, within} from '@testing-library/react'
import {beforeAll, describe, expect, test, vi} from 'vitest'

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

beforeAll(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () =>
      ({
        x: 0,
        y: 0,
        width: 100,
        height: 40,
        top: 0,
        right: 100,
        bottom: 40,
        left: 0,
        toJSON: () => ({}),
      }) as DOMRect,
  )
})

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
    processInfo: {
      process_status: undefined,
      last_status_message: 'Process completed successfully.',
      errors: undefined,
      warnings: undefined,
      complete_time: undefined,
      n_entries: 1,
    },
  }

  test('renders details button', () => {
    renderComponent(projectBase)
    expect(
      screen.getByTestId('project-show-processing-details-action'),
    ).toBeInTheDocument()
    expect(
      screen.queryByTestId('project-reprocess-action'),
    ).not.toBeInTheDocument()
  })

  test('dialog action can be disabled', () => {
    renderComponent({...projectBase, disabled: true})
    expect(
      screen.getByTestId('project-show-processing-details-action'),
    ).toBeDisabled()
    expect(
      screen.queryByTestId('project-reprocess-action'),
    ).not.toBeInTheDocument()
  })

  test('shows processing label when running', () => {
    renderComponent({...projectBase, processRunning: true})
    expect(
      screen.getByTestId('project-show-processing-details-action'),
    ).toHaveTextContent('Processing')
  })

  test('shows completed label when completed', () => {
    renderComponent({
      ...projectBase,
      processRunning: false,
      processInfo: {
        ...projectBase.processInfo,
        process_status: 'SUCCESS',
      },
    })
    expect(
      screen.getByTestId('project-show-processing-details-action'),
    ).toHaveTextContent('Completed')
  })

  test('shows idle label when stopped without outcome', () => {
    renderComponent({
      ...projectBase,
      processRunning: false,
      processInfo: {
        ...projectBase.processInfo,
        process_status: undefined,
        last_status_message: undefined,
      },
    })
    expect(
      screen.getByTestId('project-show-processing-details-action'),
    ).toHaveTextContent('Idle')
  })

  test('shows failed label when failed', () => {
    renderComponent({
      ...projectBase,
      processInfo: {
        ...projectBase.processInfo,
        process_status: 'FAILURE',
        last_status_message: 'Process failed due to parser error.',
      },
    })
    expect(
      screen.getByTestId('project-show-processing-details-action'),
    ).toHaveTextContent('Failed')
  })

  test('stop action is shown when processing is running', () => {
    renderComponent({...projectBase, processRunning: true})
    fireEvent.click(
      screen.getByTestId('project-show-processing-details-action'),
    )
    expect(
      screen.queryByTestId('project-reprocess-action'),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).toBeInTheDocument()
  })

  test('reprocess is shown when processing is not running', () => {
    renderComponent({...projectBase, processRunning: false})
    fireEvent.click(
      screen.getByTestId('project-show-processing-details-action'),
    )
    expect(screen.getByTestId('project-reprocess-action')).not.toBeDisabled()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('process indicator is shown when processing is running', () => {
    renderComponent({...projectBase, processRunning: true})
    expect(
      screen.queryByTestId('project-processing-indicator'),
    ).toBeInTheDocument()
  })

  test('process detail dialog opens on click', () => {
    renderComponent({...projectBase, processRunning: true})
    fireEvent.click(
      screen.getByTestId('project-show-processing-details-action'),
    )
    expect(screen.getByText('Matched files to 1 entries.')).toBeInTheDocument()
  })

  test('button is set to stop when mutation is pending', () => {
    vi.spyOn(mutations, 'useProjectProcess').mockReturnValue({
      mutate: mockProcessMutate,
      isPending: true,
    } as unknown as ReturnType<typeof mutations.useProjectProcess>)

    renderComponent(projectBase)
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
    fireEvent.click(
      screen.getByTestId('project-show-processing-details-action'),
    )
    fireEvent.click(screen.getByTestId('project-reprocess-action'))
    expect(mockProcessMutate).toHaveBeenCalledWith(undefined, {
      onError: raiseError,
    })
  })

  test('calls stop processing mutation on click', () => {
    renderComponent({...projectBase, processRunning: true})
    fireEvent.click(
      screen.getByTestId('project-show-processing-details-action'),
    )
    fireEvent.click(screen.getByTestId('project-stop-processing-action'))
    expect(mockStopProcessingMutate).toHaveBeenCalledWith(undefined, {
      onError: raiseError,
    })
  })

  test.each([
    {
      step: 'Matching',
      processStatus: 'RUNNING',
      lastStatusMessage: 'Matching',
      visibleContent: 'Matched files to 1 entries.',
    },
    {
      step: 'Parsing',
      processStatus: 'RUNNING',
      lastStatusMessage: 'Parsing level 0',
      visibleContent: '0 of 1 matched entries processed.',
    },
    {
      step: 'Cleanup',
      processStatus: 'RUNNING',
      lastStatusMessage: 'Cleanup',
      visibleContent: '0 warnings, 0 errors found during processing.',
    },
  ])(
    'shows all process steps and marks $step as active when process_status is $processStatus and last_status_message is in that step',
    ({step, processStatus, lastStatusMessage, visibleContent}) => {
      renderComponent({
        ...projectBase,
        processRunning: false,
        processInfo: {
          ...projectBase.processInfo,
          process_status: processStatus,
          last_status_message: lastStatusMessage,
        },
      })

      fireEvent.click(
        screen.getByTestId('project-show-processing-details-action'),
      )

      const matchingStep = screen.getByText('Matching').closest('.MuiStep-root')
      const parsingStep = screen.getByText('Parsing').closest('.MuiStep-root')
      const cleanupStep = screen.getByText('Cleanup').closest('.MuiStep-root')

      expect(matchingStep).toBeInTheDocument()
      expect(parsingStep).toBeInTheDocument()
      expect(cleanupStep).toBeInTheDocument()

      const activeStep = screen.getByText(step).closest('.MuiStep-root')
      expect(activeStep).toBeInTheDocument()
      expect(
        within(activeStep as HTMLElement).queryByTestId(
          'project-processing-indicator',
        ),
      ).toBeInTheDocument()

      if (visibleContent) {
        expect(screen.getByText(visibleContent)).toBeInTheDocument()
      }
    },
  )

  test('shows successful and failed counts in parsing step after parsing is done', () => {
    renderComponent({
      ...projectBase,
      processRunning: false,
      processInfo: {
        ...projectBase.processInfo,
        process_status: 'RUNNING',
        last_status_message: 'Cleanup',
        processing_successful: 2,
        processing_failed: 1,
      },
    })

    fireEvent.click(screen.getByTestId('project-show-processing-details-action'))

    expect(
      screen.getByText(
        '2 entries successfully processed, 1 entries failed processing.',
      ),
    ).toBeInTheDocument()
  })

  test('shows only successful entries as processed while parsing is running', () => {
    renderComponent({
      ...projectBase,
      processRunning: false,
      processInfo: {
        ...projectBase.processInfo,
        process_status: 'RUNNING',
        last_status_message: 'Parsing level 1',
        n_entries: 5,
        processing_successful: 2,
        processing_failed: 1,
      },
    })

    fireEvent.click(screen.getByTestId('project-show-processing-details-action'))

    expect(screen.getByText('2 of 5 matched entries processed.')).toBeInTheDocument()
  })

  test.each([
    {
      processStatus: 'SUCCESS',
      expectedLabel: 'Completed',
      expectedSummary: 'Processing completed.',
    },
    {
      processStatus: 'FAILURE',
      expectedLabel: 'Failed',
      expectedSummary: 'Processing failed.',
    },
    {
      processStatus: 'PENDING',
      expectedLabel: 'Idle',
      expectedSummary: 'Processing is idle.',
    },
    {
      processStatus: 'READY',
      expectedLabel: 'Idle',
      expectedSummary: 'Processing is idle.',
    },
    {
      processStatus: null,
      expectedLabel: 'Idle',
      expectedSummary: 'Processing is idle.',
    },
  ])(
    'shows the expected button label and summary when process_status is $processStatus',
    ({processStatus, expectedLabel, expectedSummary}) => {
      renderComponent({
        ...projectBase,
        processRunning: false,
        processInfo: {
          ...projectBase.processInfo,
          process_status: processStatus as string | undefined,
        },
      })

      expect(
        screen.getByTestId('project-show-processing-details-action'),
      ).toHaveTextContent(expectedLabel)

      fireEvent.click(
        screen.getByTestId('project-show-processing-details-action'),
      )

      expect(screen.getByText(expectedSummary)).toBeInTheDocument()
      expect(screen.getByTestId('project-reprocess-action')).toBeInTheDocument()
      expect(
        screen.queryByTestId('project-stop-processing-action'),
      ).not.toBeInTheDocument()
    },
  )
})
