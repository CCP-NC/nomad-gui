import {ApiError} from './api/ApiProvider'
import {RouterContext} from './routes/__root'

export function assertAuthentication(context: RouterContext) {
  if (!context.auth.isAuthenticated) {
    throw new ApiError('Authentication required.', 401)
  }
}
