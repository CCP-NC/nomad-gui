import Cookies from 'js-cookie'
import {User} from 'oidc-client-ts'

import config from '../config'
import {AuthType} from '../hooks/AuthContext'

const cookiePath = () => {
  const apiBase = config.services.api_base_path as string
  return apiBase.startsWith('/') ? apiBase : new URL(apiBase).pathname
}

export function syncAuthorizationCookie(user: User | null | undefined) {
  const path = cookiePath()
  if (user?.access_token) {
    Cookies.set('Authorization', `Bearer ${user.access_token}`, {
      sameSite: 'strict',
      expires: user.expires_at ? new Date(user.expires_at * 1000) : undefined,
      path,
    })
  } else {
    Cookies.remove('Authorization', {path})
  }
}

/** Returns whether a browser download can proceed, including anonymously. */
export async function refreshBrowserAuth(
  auth: AuthType,
  minValidity = 30,
): Promise<boolean> {
  let user = auth.user
  if (!user) {
    syncAuthorizationCookie(null)
    return true
  }

  if ((user.expires_in ?? 0) <= minValidity) {
    user = await auth.signinSilent()
    if (!user) return false
  }

  syncAuthorizationCookie(user)
  return true
}
