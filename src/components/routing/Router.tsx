import {RouterProvider} from '@tanstack/react-router'

import useApi from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import {router} from '../../router'

export default function Router() {
  // If user has not been resolved, do not load any routes. This simplifies the
  // rendering logic and prevents performing API queries without the correct
  // credentials.
  const auth = useAuth()
  const api = useApi()

  return auth.isLoading ? null : (
    <RouterProvider router={router} context={{api, auth}} />
  )
}
