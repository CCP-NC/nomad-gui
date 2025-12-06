import {User} from 'oidc-client-ts'

/**
 * Creates the required headers for API requests based on the user authentication.
 * @param user The authenticated user object.
 * @param contentType Optional content type for the request. Set to null to omit.
 * @returns HeadersInit object with appropriate headers set.
 */
export function getHeaders(
  user: User | null | undefined,
  contentType?: string | null,
) {
  const headers: HeadersInit = {
    Accept: 'application/json',
    ...(contentType === null
      ? {}
      : {'Content-Type': contentType ?? 'application/json'}),
  }
  if (user?.access_token) {
    headers['Authorization'] = `Bearer ${user.access_token}`
  }
  return headers
}
