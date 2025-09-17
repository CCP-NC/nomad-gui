import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import ActionInstancePage from './ActionInstancePage'

vi.mock('../../hooks/useActions', () => ({
  useActionInstance: () => ({
    data: {
      status: 'RUNNING',
    },
    isLoading: false,
    isError: false,
    error: null,
  }),
}))

vi.mock('./ActionInstanceMetadata', () => ({
  default: () => <div>ActionInstanceMetadata</div>,
}))

vi.mock('../../components/actions/ActionStopButton', () => ({
  default: () => <div>ActionStopButton</div>,
}))

vi.mock('../../components/routing/useRoute', () => ({
  default: () => ({
    params: {instanceId: '123'},
    fullMatch: [],
  }),
}))

describe('ActionInstancePage', () => {
  it('should render the page with the correct components', () => {
    render(<ActionInstancePage />)

    expect(screen.getByText('Action Instance: 123')).toBeInTheDocument()
    expect(screen.getByText('ActionStopButton')).toBeInTheDocument()
  })
})
