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

/**
 * Safely attaches an event listener to a DOM target. No-op if the target is
 * null or does not support `addEventListener`.
 *
 * @param obj The event target (e.g. `window`, `document`, an element), or `null`.
 * @param args The arguments forwarded to `addEventListener` — typically
 *   `(type, listener, options?)`.
 *
 * @example
 * on(window, 'resize', handleResize)
 * on(el, 'scroll', handler, { passive: true })
 */
export function on<T extends Window | Document | HTMLElement | EventTarget>(
  obj: T | null,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type
  ...args: Parameters<T['addEventListener']> | [string, Function | null, ...any]
): void {
  if (obj && obj.addEventListener) {
    obj.addEventListener(
      ...(args as Parameters<HTMLElement['addEventListener']>),
    )
  }
}

/**
 * Safely removes an event listener from a DOM target. No-op if the target is
 * null or does not support `removeEventListener`.
 *
 * @param obj The event target (e.g. `window`, `document`, an element), or `null`.
 * @param args The arguments forwarded to `removeEventListener` — typically
 *   `(type, listener, options?)`. Must match those passed to {@link on}.
 *
 * @example
 * off(window, 'resize', handleResize)
 */
export function off<T extends Window | Document | HTMLElement | EventTarget>(
  obj: T | null,
  ...args:
    | Parameters<T['removeEventListener']>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type
    | [string, Function | null, ...any]
): void {
  if (obj && obj.removeEventListener) {
    obj.removeEventListener(
      ...(args as Parameters<HTMLElement['removeEventListener']>),
    )
  }
}
