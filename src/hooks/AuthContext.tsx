import {createContext} from 'react'
import {useAuth as useOIDCAuth} from 'react-oidc-context'

export type AuthType = ReturnType<typeof useOIDCAuth>
export const AuthContext = createContext<AuthType | undefined>(undefined)
