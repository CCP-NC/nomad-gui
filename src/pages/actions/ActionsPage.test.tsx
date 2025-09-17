import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import Router from '../../components/routing/Router'
import {Route} from '../../components/routing/types'
import ActionsPage from './ActionsPage'

vi.mock('../../hooks/useActions', () => ({
  useActionResponse: () => ({
    data: [],
    isLoading: false,
    isError: false,
    error: null,
  }),
}))

vi.mock('../../components/actions/ActionsInstanceTable', () => ({
  default: () => <div>ActionsInstanceTable</div>,
}))

vi.mock('../../components/actions/ActionNewButton', () => ({
  default: () => <div>ActionNewButton</div>,
}))

describe('ActionsPage', () => {
  it('should render the page with the correct components', () => {
    const route: Route = {
      routeId: 'test',
      path: '/',
      component: ActionsPage,
    }
    render(<Router route={route} />)

    expect(screen.getByText('NOMAD Actions')).toBeInTheDocument()
    expect(screen.getByText('ActionNewButton')).toBeInTheDocument()
    expect(screen.getByText('Action History')).toBeInTheDocument()
    expect(screen.getByText('ActionsInstanceTable')).toBeInTheDocument()
  })
})
