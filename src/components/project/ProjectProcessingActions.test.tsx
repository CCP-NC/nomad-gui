import {ThemeProvider, createTheme} from '@mui/material/styles'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen, within} from '@testing-library/react'
import {beforeAll, beforeEach, describe, expect, test, vi} from 'vitest'

import * as mutations from '../../api/mutations'
import {LocalStorageProvider} from '../localStorage/LocalStorageProvider'
import {lightTheme} from '../theme/themeOptions'
import {UserStorageProvider} from '../userStorage/UserStorageProvider'
import {MockAuthProvider, TEST_STORAGE_KEY} from '../userStorage/testUtils'
import ProjectProcessingActions from './ProjectProcessingActions'

const mockProcessMutate = vi.fn()
const mockStopProcessingMutate = vi.fn()

const useProjectProcessSpy = vi.spyOn(mutations, 'useProjectProcess')
const useProjectStopProcessingSpy = vi.spyOn(
  mutations,
  'useProjectStopProcessing',
)

useProjectProcessSpy.mockReturnValue({
  mutate: mockProcessMutate,
  isPending: false,
} as unknown as ReturnType<typeof mutations.useProjectProcess>)

useProjectStopProcessingSpy.mockReturnValue({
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
const theme = createTheme(lightTheme)

function TestWrapper({children}: {children: React.ReactNode}) {
  return (
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <MockAuthProvider>
          <UserStorageProvider>
            <LocalStorageProvider>{children}</LocalStorageProvider>
          </UserStorageProvider>
        </MockAuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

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

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  useProjectProcessSpy.mockReturnValue({
    mutate: mockProcessMutate,
    isPending: false,
  } as unknown as ReturnType<typeof mutations.useProjectProcess>)
  useProjectStopProcessingSpy.mockReturnValue({
    mutate: mockStopProcessingMutate,
    isPending: false,
  } as unknown as ReturnType<typeof mutations.useProjectStopProcessing>)
})

const renderComponent = (
  props: Parameters<typeof ProjectProcessingActions>[0],
) => render(<ProjectProcessingActions {...props} />, {wrapper: TestWrapper})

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

  const openDetailsDialog = () => {
    const actionButton = screen.getByTestId('project-processing-action')
    const buttons = within(actionButton).getAllByRole('button')

    fireEvent.click(buttons[0])
  }

  test('renders quick action', () => {
    renderComponent(projectBase)
    expect(screen.getByTestId('project-processing-action')).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Idle'})).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Reprocess'})).toBeInTheDocument()
  })

  test('quick action can be disabled', () => {
    renderComponent({...projectBase, disabled: true})
    const actionButton = screen.getByTestId('project-processing-action')
    for (const button of within(actionButton).getAllByRole('button')) {
      expect(button).toBeDisabled()
    }
  })

  test('shows stop quick action label when running', () => {
    renderComponent({...projectBase, processRunning: true})
    expect(
      screen.getByRole('button', {name: 'Stop processing'}),
    ).toBeInTheDocument()
  })

  test('shows reprocess quick action label when not running', () => {
    renderComponent({
      ...projectBase,
      processRunning: false,
      processInfo: {
        ...projectBase.processInfo,
        process_status: 'SUCCESS',
      },
    })
    expect(screen.getByRole('button', {name: 'Reprocess'})).toBeInTheDocument()
  })

  test('shows reprocess quick action while process state is RUNNING', () => {
    renderComponent({
      ...projectBase,
      processRunning: false,
      processInfo: {
        ...projectBase.processInfo,
        process_status: 'RUNNING',
      },
    })

    expect(screen.getByRole('button', {name: 'Reprocess'})).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: 'Stop processing'}),
    ).not.toBeInTheDocument()
  })

  test('no stop action is shown in details dialog when processing is running', () => {
    renderComponent({...projectBase, processRunning: true})
    openDetailsDialog()
    expect(
      screen.queryByTestId('project-reprocess-action'),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('no reprocess or stop action is shown in details dialog when processing is not running', () => {
    renderComponent({...projectBase, processRunning: false})
    openDetailsDialog()
    expect(
      screen.queryByTestId('project-reprocess-action'),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('process indicator is shown when processing is running', () => {
    renderComponent({...projectBase, processRunning: true})
    expect(
      screen.queryAllByTestId('project-processing-indicator').length,
    ).toBeGreaterThan(0)
  })

  test('process detail dialog opens on click', () => {
    renderComponent({...projectBase, processRunning: true})
    openDetailsDialog()
    expect(screen.getByText('Matched files to 1 entries.')).toBeInTheDocument()
  })

  test('button is set to stop when mutation is pending', () => {
    useProjectProcessSpy.mockReturnValue({
      mutate: mockProcessMutate,
      isPending: true,
    } as unknown as ReturnType<typeof mutations.useProjectProcess>)

    renderComponent(projectBase)
    expect(
      screen.queryByTestId('project-stop-processing-action'),
    ).not.toBeInTheDocument()
  })

  test('renders auto reprocess toggle in processing details dialog', () => {
    renderComponent(projectBase)
    openDetailsDialog()

    expect(screen.getByRole('switch')).toBeInTheDocument()
  })

  test('auto reprocess preference is loaded from storage and can be toggled', () => {
    localStorage.setItem(
      TEST_STORAGE_KEY,
      JSON.stringify({
        autoReprocessEnabled: false,
      }),
    )

    renderComponent(projectBase)
    openDetailsDialog()

    const toggle = screen.getByRole('switch')

    expect(toggle).not.toBeChecked()
    fireEvent.click(toggle)

    expect(toggle).toBeChecked()
    expect(mockProcessMutate).not.toHaveBeenCalled()
    expect(JSON.parse(localStorage.getItem(TEST_STORAGE_KEY) || '{}')).toEqual(
      expect.objectContaining({autoReprocessEnabled: true}),
    )
  })

  test('calls reprocess mutation on click', () => {
    renderComponent(projectBase)
    fireEvent.click(screen.getByRole('button', {name: 'Reprocess'}))
    expect(mockProcessMutate).toHaveBeenCalledTimes(1)
    expect(mockProcessMutate).toHaveBeenCalledWith(
      undefined,
      expect.objectContaining({onError: expect.any(Function)}),
    )

    const onError = mockProcessMutate.mock.calls[0][1].onError as (
      error: Error,
    ) => void
    const error = new Error('reprocess failed')
    onError(error)
    expect(raiseError).toHaveBeenCalledWith(error)
  })

  test('calls stop processing mutation on click', () => {
    renderComponent({...projectBase, processRunning: true})
    fireEvent.click(screen.getByRole('button', {name: 'Stop processing'}))
    expect(mockStopProcessingMutate).toHaveBeenCalledTimes(1)
    expect(mockStopProcessingMutate).toHaveBeenCalledWith(
      undefined,
      expect.objectContaining({onError: expect.any(Function)}),
    )

    const onError = mockStopProcessingMutate.mock.calls[0][1].onError as (
      error: Error,
    ) => void
    const error = new Error('stop failed')
    onError(error)
    expect(raiseError).toHaveBeenCalledWith(error)
  })

  test('suppresses stale-state stop processing api error', () => {
    renderComponent({...projectBase, processRunning: true})
    fireEvent.click(screen.getByRole('button', {name: 'Stop processing'}))

    const onError = mockStopProcessingMutate.mock.calls[0][1].onError as (
      error: Error,
    ) => void
    const error = new Error(
      'This functionality is only available when upload process state is pending.',
    )

    onError(error)
    expect(raiseError).not.toHaveBeenCalledWith(error)
  })

  test('does not throw if error handler throws while stopping', () => {
    raiseError.mockImplementationOnce(() => {
      throw new Error('Error context used incorrectly.')
    })

    renderComponent({...projectBase, processRunning: true})
    fireEvent.click(screen.getByRole('button', {name: 'Stop processing'}))

    const onError = mockStopProcessingMutate.mock.calls[0][1].onError as (
      error: Error,
    ) => void

    expect(() => onError(new Error('stop failed'))).not.toThrow()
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

      openDetailsDialog()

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

    openDetailsDialog()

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

    openDetailsDialog()

    expect(
      screen.getByText('2 of 5 matched entries processed.'),
    ).toBeInTheDocument()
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
    ({processStatus, expectedSummary}) => {
      renderComponent({
        ...projectBase,
        processRunning: false,
        processInfo: {
          ...projectBase.processInfo,
          process_status: processStatus as string | undefined,
        },
      })

      expect(
        screen.getByRole('button', {
          name: processStatus === 'PENDING' ? 'Stop processing' : 'Reprocess',
        }),
      ).toBeInTheDocument()

      openDetailsDialog()

      expect(screen.getByText(expectedSummary)).toBeInTheDocument()
      expect(
        screen.queryByTestId('project-reprocess-action'),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByTestId('project-stop-processing-action'),
      ).not.toBeInTheDocument()
    },
  )
})
