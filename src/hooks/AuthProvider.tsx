import {useEffect, useRef, useState} from 'react'
import type {ReactNode} from 'react'
import {
  AuthProvider as OIDCAuthProvider,
  AuthProviderProps as OIDCAuthProviderProps,
  hasAuthParams,
  useAuth as useOIDCAuth,
} from 'react-oidc-context'

import config from '../config'
import {syncAuthorizationCookie} from '../utils/authCookie'
import {AuthContext, AuthType} from './AuthContext'

const oidcRedirectUriParameters = [
  'code',
  'state',
  'session_state',
  'iss',
  'error',
  'error_description',
  'error_uri',
]

function clearOidcRedirectParams() {
  const url = new URL(window.location.href)
  oidcRedirectUriParameters.forEach((param) => url.searchParams.delete(param))
  window.history.replaceState({}, document.title, url)
}

const oidcConfig = {
  authority: `${config.keycloak.public_server_url?.replace(/\/$/, '')}/realms/${
    config.keycloak.realm_name
  }`,
  client_id: config.keycloak.client_id as string,
  redirect_uri: window.location.toString(),
  onSigninCallback: clearOidcRedirectParams,
  disablePKCE: !config.services.https,
} satisfies OIDCAuthProviderProps

export function AuthProviderOIDC({children}: {children: ReactNode}) {
  return <OIDCAuthProvider {...oidcConfig}>{children}</OIDCAuthProvider>
}

export function AuthProvider({children}: {children: ReactNode}) {
  const auth = useOIDCAuth()
  const hasTriedSilentSignin = useRef(false)
  const [response, setResponse] = useState<AuthType>({
    isLoading: true,
    user: undefined,
  } as AuthType)

  useEffect(() => {
    if (auth.isLoading) return

    if (auth.error?.source === 'signinCallback') {
      // A failed callback does not call onSigninCallback. Remove its URL
      // parameters so the user can start a fresh sign-in attempt.
      hasTriedSilentSignin.current = true
      if (hasAuthParams()) clearOidcRedirectParams()
    }

    if (
      !hasAuthParams() &&
      !auth.isAuthenticated &&
      !auth.activeNavigator &&
      !hasTriedSilentSignin.current
    ) {
      hasTriedSilentSignin.current = true
      void auth.signinSilent()
      return
    }

    // Keep the application in its initial loading state while the automatic
    // silent sign-in is running. Once it finishes, mirror the complete OIDC
    // state, including errors. react-oidc-context catches errors from methods
    // such as signinRedirect and exposes them through auth.error instead of
    // rejecting the promise to the calling component.
    if (auth.activeNavigator === 'signinSilent') return

    setResponse({...auth, isLoading: false})
  }, [auth])

  useEffect(() => {
    syncAuthorizationCookie(auth.isAuthenticated ? auth.user : null)
  }, [auth.isAuthenticated, auth.user])

  return (
    <AuthContext.Provider value={response}>{children}</AuthContext.Provider>
  )
}
