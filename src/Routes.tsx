import {RouterOptions} from 'wouter'

import Router from './components/routing/Router'
import loader from './components/routing/loader'
import useAuth from './hooks/useAuth'
import {rootRoute} from './rootRoute'
import {ENV} from './utils/env'

export default function Routes() {
  // If user has not been resolved, do not load any routes. This simplifies the
  // rendering logic and prevents performing API queries without the correct
  // credentials.
  const {isLoading} = useAuth()
  if (isLoading) {
    return null
  }

  const props = {} as RouterOptions
  if (ENV.MODE === 'production' && ENV.BASE_URL !== '/') {
    props.base = ENV.BASE_URL
  }
  return <Router route={rootRoute} loader={loader} {...props} />
}
