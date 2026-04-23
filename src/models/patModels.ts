import type {
  PATCreateRequest,
  PATMetadata,
} from './patCreateRequestModels'
import type {PATCreationResponse} from './patCreationResponseModels'
import type {
  PATQueryResponse,
  PATResponse,
} from './patQueryResponseModels'
import type {PersonalAccessTokenScope} from './patScopesData'
export {personalAccessTokenScopes} from './patScopesData'

export type PersonalAccessToken = PATResponse
export type PersonalAccessTokenListResponse = PATQueryResponse
export type PersonalAccessTokenMutationResponse = PATCreationResponse
export type PersonalAccessTokenCreateRequest = Omit<
  PATCreateRequest,
  'expires_in_days'
> & {
  expires_in_days?: number | null
}
export type PersonalAccessTokenMetadata = PATMetadata
export type {PersonalAccessTokenScope}
