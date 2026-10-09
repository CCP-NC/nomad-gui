import type {AuthType} from './AuthContext'

export function isBackgroundAuthError(error: AuthType['error']) {
  return error?.source === 'signinSilent' || error?.source === 'renewSilent'
}
