import {Route} from '../../components/routing/types'
import ActionInstancePage from './ActionInstancePage'
import ActionsPage from './ActionsPage'
import CreateActionsPage from './CreateActionsPage'

export const actionsRoute: Route = {
  routeId: 'actions',
  path: 'actions',
  component: ActionsPage,
}

export const createActionRoute: Route = {
  routeId: 'actions/new',
  path: 'actions/new',
  component: CreateActionsPage,
}

export const actionInstanceRoute: Route = {
  routeId: 'actions/instance',
  path: 'actions/:instanceId',
  component: ActionInstancePage,
}
