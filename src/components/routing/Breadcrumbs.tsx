import {
  Link,
  Breadcrumbs as MUIBreadcrumbs,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  Link as RouterLink,
  useParams,
  useRouterState,
} from '@tanstack/react-router'
import {useMemo} from 'react'

import {resolveBreadcrumbs} from './breadcrumbRegistry'

export default function Breadcrumbs() {
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'))
  const pathname = useRouterState({select: (s) => s.location.pathname})
  const params = useParams({strict: false}) as Record<string, string>
  const breadcrumbs = useMemo(
    () => resolveBreadcrumbs(pathname, params, isSmallScreen),
    [pathname, params, isSmallScreen],
  )

  return (
    <MUIBreadcrumbs aria-label='breadcrumb'>
      {breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1
        return isLast ? (
          <span key={index}>{item.label}</span>
        ) : (
          <Link
            key={index}
            component={RouterLink}
            to={item.path}
            underline='hover'
            color='inherit'
          >
            {item.label}
          </Link>
        )
      })}
    </MUIBreadcrumbs>
  )
}
