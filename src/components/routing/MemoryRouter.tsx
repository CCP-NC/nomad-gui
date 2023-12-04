import {Snackbar} from '@mui/material'
import {Link as MuiLink} from '@mui/material'
import React, {Ref, useCallback, useMemo, useState} from 'react'
import {LinkProps} from 'wouter'

import Routes, {Location, RoutesProps} from './Routes'
import useRouter, {routerContext} from './useRouter'

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  props,
  ref,
) {
  const {navigate} = useRouter()
  const handleClick = useCallback(() => {
    if (props.to) {
      navigate(props.to)
    }
  }, [navigate, props.to])

  return (
    <MuiLink href='#' onClick={handleClick} ref={ref}>
      {props.children}
    </MuiLink>
  )
})

/**
 * A route that stored the current location in a react state variable
 * instead of using the browser location. This is useful to reuse
 * routing dependent functionality in modals and other components that
 * are not suppose to change the main browser location.
 */
export default function MemoryRouter({
  route,
  loader,
  initialUrl,
  debugSnackbar,
}: Omit<RoutesProps, 'location' | 'navigate'> & {
  initialUrl?: string
  debugSnackbar?: boolean
}) {
  const [url, setUrl] = useState(initialUrl || '/')

  const location = useMemo(() => {
    const [path, rawSearch] = url.split('?')
    return {
      path,
      rawSearch: Object.fromEntries(
        new URLSearchParams(rawSearch || '').entries(),
      ),
    } as Location
  }, [url])

  const navigate = useCallback((url: string) => {
    setUrl(url)
  }, [])

  const routerValue = useMemo(() => {
    return {
      navigate,
      createLink: (props: LinkProps, ref: Ref<HTMLAnchorElement>) => {
        return <Link ref={ref} {...props} />
      },
    }
  }, [navigate])

  return (
    <routerContext.Provider value={routerValue}>
      <Routes
        route={route}
        loader={loader}
        location={location}
        navigate={navigate}
      />
      {debugSnackbar && <Snackbar open message={location.path} />}
    </routerContext.Provider>
  )
}
