import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import * as useActions from '../../hooks/useActions'
import ActionStopButton from './ActionStopButton'

describe('ActionStopButton', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should not render the button if the status is not PENDING or RUNNING', () => {
    vi.spyOn(useActions, 'useStopAction').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)
    render(<ActionStopButton instanceId='123' status='SUCCESS' />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('should render the button if the status is PENDING', () => {
    vi.spyOn(useActions, 'useStopAction').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)
    render(<ActionStopButton instanceId='123' status='PENDING' />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('should render the button if the status is RUNNING', () => {
    vi.spyOn(useActions, 'useStopAction').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)
    render(<ActionStopButton instanceId='123' status='RUNNING' />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('should call the mutate function when the button is clicked', async () => {
    const mockMutate = vi.fn()
    vi.spyOn(useActions, 'useStopAction').mockReturnValue({
      mutate: mockMutate,
      isPending: false,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)
    render(<ActionStopButton instanceId='123' status='RUNNING' />)
    await userEvent.click(screen.getByRole('button'))
    expect(mockMutate).toHaveBeenCalledWith('123')
  })

  it('should disable the button when the mutation is pending', () => {
    vi.spyOn(useActions, 'useStopAction').mockReturnValue({
      mutate: vi.fn(),
      isPending: true,
      error: null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    render(<ActionStopButton instanceId='123' status='RUNNING' />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('should display an error message if the mutation fails', () => {
    vi.spyOn(useActions, 'useStopAction').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      error: new Error('Something went wrong'),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    render(<ActionStopButton instanceId='123' status='RUNNING' />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })
})
