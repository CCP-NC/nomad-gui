import {Route} from '../../components/routing/types'
import {UserRequest} from '../../models/graphRequestModels'
import {UserResponse} from '../../models/graphResponseModels'

export const appearanceRoute: Route = {
  routeId: 'settings/appearance',
  path: 'appearance',
  request: undefined,
  onlyRender: '',
  lazyComponent: async () => import('./AppearanceSubpage'),
}

export const profileRoute: Route<UserRequest, UserResponse> = {
  routeId: 'settings/profile',
  path: 'profile',
  requestPath: 'users/me',
  request: {},
  onlyRender: '',
  lazyComponent: async () => import('./ProfileSubpage'),
}

export const tokensRoute: Route = {
  routeId: 'settings/tokens',
  path: 'tokens',
  request: undefined,
  onlyRender: '',
  lazyComponent: async () => import('./TokensSubpage'),
}

export const settingsRoute: Route = {
  routeId: 'settings',
  path: 'settings',
  request: undefined,
  lazyComponent: async () => import('./SettingsPage'),
  breadcrumb: ({path}) => path,
  redirect: () => '/settings/profile',
  onlyRender: ['', 'appearance', 'profile', 'tokens'],
  children: [appearanceRoute, profileRoute, tokensRoute],
}

export default settingsRoute
