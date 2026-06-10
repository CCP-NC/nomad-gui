import {useEffect, useRef, useState} from 'react'
import type {ReactNode} from 'react'
import {
  AuthProvider as OIDCAuthProvider,
  AuthProviderProps as OIDCAuthProviderProps,
  hasAuthParams,
  useAuth as useOIDCAuth,
} from 'react-oidc-context'

import config from '../config'
import {AuthContext, AuthType} from './AuthContext'
import useCookie from './useCookie'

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

export function AuthProviderOIDC({children}: {children: ReactNode}) {
  return <OIDCAuthProvider {...oidcConfig}>{children}</OIDCAuthProvider>
}

export function AuthProvider({children}: {children: ReactNode}) {
  const auth = useOIDCAuth()
  const [, setAuthCookie, deleteAuthCookie] = useCookie('Authorization')
  const hasTriedSilentSignin = useRef(false)
  const [response, setResponse] = useState<AuthType>({
    isLoading: true,
    user: undefined,
  } as AuthType)

  useEffect(() => {
    if (
      !hasAuthParams() &&
      !auth.isAuthenticated &&
      !auth.activeNavigator &&
      !auth.isLoading &&
      !hasTriedSilentSignin.current
    ) {
      hasTriedSilentSignin.current = true
      auth.signinSilent().then((user) => {
        setResponse({...auth, isLoading: false, user})
      })
    } else if (auth.isAuthenticated) {
      setResponse({...auth, isLoading: false})
    }
  }, [auth])

  useEffect(() => {
    const apiBase = config.services.api_base_path as string
    const path = apiBase.startsWith('/') ? apiBase : new URL(apiBase).pathname
    if (auth.isAuthenticated && auth.user) {
      setAuthCookie(`Bearer ${auth.user.access_token}`, {
        sameSite: 'strict',
        expires: auth.user.expires_at,
        path,
      })
    } else {
      deleteAuthCookie()
    }
  }, [auth.isAuthenticated, auth.user, deleteAuthCookie, setAuthCookie])

  return (
    <AuthContext.Provider value={response}>{children}</AuthContext.Provider>
  )
}
