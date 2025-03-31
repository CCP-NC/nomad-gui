import {LinearProgress} from '@mui/material'
import Box from '@mui/material/Box'
import CssBaseline from '@mui/material/CssBaseline'
import {PropsWithChildren, useEffect, useRef} from 'react'
import {
  AuthProvider as OIDCAuthProvider,
  AuthProviderProps as OIDCAuthProviderProps,
  hasAuthParams,
  useAuth,
} from 'react-oidc-context'

import config from '../../config'
import {useIsApiLoading} from '../../hooks/useApi'
import '../../legacy/tests/artifacts'
import '../../legacy/tests/env'
import DevToolsJsonViewer from '../devTools/DevToolsJsonViewer'
import useDevTools from '../devTools/useDevTools'
import Outlet from '../routing/Outlet'
import useRoute from '../routing/useRoute'

export function LoadingIndicator() {
  const {isLoading} = useRoute()
  const loading = useIsApiLoading()[0]
  if (!isLoading && !loading) {
    return null
  }
  return (
    <LinearProgress sx={{position: 'absolute', top: 0, left: 0, right: 0}} />
  )
}

const oidcRedirectUriParameters = ['code', 'state', 'session_state', 'iss']

const oidcConfig = {
  authority: `${config.keycloak.public_server_url?.replace(/\/$/, '')}/realms/${
    config.keycloak.realm_name
  }`,
  client_id: config.keycloak.client_id as string,
  redirect_uri: window.location.toString(),
  onSigninCallback: () => {
    // this removes the OIDC specific parameters from the URL after getting
    // back from the OIDC provider
    const url = new URL(window.location.href)
    const params = new URLSearchParams(url.search)
    oidcRedirectUriParameters.forEach((param) => params.delete(param))
    url.search = params.toString()
    window.history.replaceState({}, document.title, url)
  },
} satisfies OIDCAuthProviderProps

export function AuthDevTool() {
  const auth = useAuth()
  return <DevToolsJsonViewer value={auth} />
}

export function AuthProvider({children}: PropsWithChildren) {
  return <OIDCAuthProvider {...oidcConfig}>{children}</OIDCAuthProvider>
}

export default function App({children}: PropsWithChildren) {
  const {isAuthenticated, isLoading, activeNavigator, signinSilent} = useAuth()

  const hasTriedSilentSignin = useRef(false)

  useEffect(() => {
    if (
      !hasAuthParams() &&
      !isAuthenticated &&
      !activeNavigator &&
      !isLoading &&
      !hasTriedSilentSignin.current
    ) {
      hasTriedSilentSignin.current = true
      signinSilent()
    }
  }, [activeNavigator, isAuthenticated, isLoading, signinSilent])

  const devTools = useDevTools()

  useEffect(() => {
    devTools.registerTool('auth', <AuthDevTool />)
    return () => devTools.unregisterTool('auth')
  }, [devTools])

  return (
    <>
      <CssBaseline />
      <LoadingIndicator />
      <Box component='main' sx={{height: '100%'}}>
        {children || <Outlet />}
      </Box>
    </>
  )
}
