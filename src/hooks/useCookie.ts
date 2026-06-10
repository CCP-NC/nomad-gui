import Cookies from 'js-cookie'
import {useCallback, useState} from 'react'

/**
 * React hook that returns the current value of a cookie, a callback to update
 * the cookie and a callback to delete the cookie.
 *
 * The cookie is read once on mount via `js-cookie`. The returned updater and
 * remover write through to the cookie and update local state so the component
 * re-renders.
 *
 * @param cookieName The name of the cookie to read and manage.
 * @returns A tuple of `[value, updateCookie, deleteCookie]`:
 *  - `value`: the current cookie value, or `null` if the cookie is not set.
 *  - `updateCookie(newValue, options?)`: sets the cookie (with optional
 *    `js-cookie` attributes such as `expires`, `path`, `domain`) and updates state.
 *  - `deleteCookie()`: removes the cookie and sets the value to `null`.
 *
 * @example
 * const [token, setToken, removeToken] = useCookie('auth_token')
 * setToken('abc123', { expires: 7 })
 * removeToken()
 */
const useCookie = (
  cookieName: string,
): [
  string | null,
  (newValue: string, options?: Cookies.CookieAttributes) => void,
  () => void,
] => {
  const [value, setValue] = useState<string | null>(
    () => Cookies.get(cookieName) || null,
  )

  const updateCookie = useCallback(
    (newValue: string, options?: Cookies.CookieAttributes) => {
      Cookies.set(cookieName, newValue, options)
      setValue(newValue)
    },
    [cookieName],
  )

  const deleteCookie = useCallback(() => {
    Cookies.remove(cookieName)
    setValue(null)
  }, [cookieName])

  return [value, updateCookie, deleteCookie]
}

export default useCookie
