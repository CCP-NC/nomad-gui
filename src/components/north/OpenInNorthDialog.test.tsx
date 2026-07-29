import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useNorthTools} from '../../hooks/useNorthTools'
import OpenInNorthDialog from './OpenInNorthDialog'

vi.mock('../../hooks/useTools', () => ({
  useTools: () => ({data: {}}),
}))

vi.mock('../../hooks/useNorthTools', () => ({
  useNorthTools: vi.fn(),
}))

const mockStopTool = vi.fn()
const mockOpenTool = vi.fn()
const mockUseNorthTools = vi.mocked(useNorthTools)

const defaultProps = {
  open: true,
  toolName: 'jupyter',
  message: 'The tool is already running.',
  showStopOnly: false,
  path: 'folder/main.py',
}

const renderDialog = (
  overrides?: Partial<typeof defaultProps>,
  toolStates: Record<string, {state: string}> = {},
) => {
  mockUseNorthTools.mockReturnValue({
    stopTool: mockStopTool,
    openTool: mockOpenTool,
    toolStates,
  } as unknown as ReturnType<typeof useNorthTools>)
  const onClose = vi.fn()
  const utils = render(
    <OpenInNorthDialog {...defaultProps} {...overrides} onClose={onClose} />,
  )
  return {...utils, onClose}
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('OpenInNorthDialog', () => {
  it('renders the title, message and action buttons', () => {
    renderDialog()
    expect(screen.getByText('Tool Status')).toBeInTheDocument()
    expect(screen.getByText('The tool is already running.')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: /stop jupyter/i}),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: /open jupyter/i}),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', {name: /cancel/i})).toBeInTheDocument()
  })

  it('hides the Open button when showStopOnly is true', () => {
    renderDialog({showStopOnly: true})
    expect(
      screen.getByRole('button', {name: /stop jupyter/i}),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: /open jupyter/i}),
    ).not.toBeInTheDocument()
  })

  it('calls onClose when Cancel is clicked', async () => {
    const {onClose} = renderDialog()
    await userEvent.click(screen.getByRole('button', {name: /cancel/i}))
    expect(onClose).toHaveBeenCalled()
  })

  it('calls stopTool and onClose when Stop is clicked', async () => {
    mockStopTool.mockResolvedValueOnce(undefined)
    const {onClose} = renderDialog()
    await userEvent.click(screen.getByRole('button', {name: /stop jupyter/i}))
    await waitFor(() => {
      expect(mockStopTool).toHaveBeenCalledWith('jupyter')
      expect(onClose).toHaveBeenCalled()
    })
  })

  it('calls openTool with the path and onClose when Open is clicked', async () => {
    const {onClose} = renderDialog()
    await userEvent.click(screen.getByRole('button', {name: /open jupyter/i}))
    expect(onClose).toHaveBeenCalled()
    expect(mockOpenTool).toHaveBeenCalledWith(
      'jupyter',
      'folder/main.py',
      undefined,
      undefined,
    )
  })

  it('shows the stopping state and disables Stop while stopping', () => {
    renderDialog(undefined, {jupyter: {state: 'stopping'}})
    const stopButton = screen.getByRole('button', {
      name: /stopping jupyter/i,
    })
    expect(stopButton).toBeInTheDocument()
    expect(stopButton).toBeDisabled()
  })
})
