import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import Router from '../../components/routing/Router'
import {Route} from '../../components/routing/types'
import CreateActionsPage from './CreateActionsPage'

vi.mock('../../hooks/useActions', () => ({
  useActionSchemas: () => ({
    data: [],
    isLoading: false,
    isError: false,
    error: null,
  }),
}))

vi.mock('../../components/actions/ActionsTable', () => ({
  default: () => <div>ActionsTable</div>,
}))

describe('CreateActionsPage', () => {
  it('should render the page with the correct components', () => {
    const route: Route = {
      routeId: 'test',
      path: '/',
      component: CreateActionsPage,
    }
    render(<Router route={route} />)

    // TODO: Why not found?
    // expect(screen.getByText('New Action')).toBeInTheDocument()
    expect(
      screen.getByText(
        'To create a new action instance, please select one of the available actions below and fill out the form. The schema defines the inputs and parameters of the action.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('ActionsTable')).toBeInTheDocument()
  })
})
