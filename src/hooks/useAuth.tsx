import {useContext} from 'react'

import {AuthContext, AuthType} from './AuthContext'

export default function useAuth() {
  // We provide a minimal mock here to allow storybook to render the components
  // depending on useAuth.
  return (
    useContext(AuthContext) ||
    ({
      signinSilent: () => {},
    } as AuthType)
  )
}
