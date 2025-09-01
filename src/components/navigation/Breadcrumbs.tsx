import {
  IconButton,
  Link,
  Breadcrumbs as MUIBreadcrumbs,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {isArray} from 'lodash'
import {useMemo} from 'react'

import {HomeIcon} from '../misc/icons'
import RouterLink from '../routing/Link'
import {BreadCrumb} from '../routing/types'
import useRoute from '../routing/useRoute'
import {Logo} from '../theme/Theme'
import useSelect from './useSelect'

export default function Breadcrumbs() {
  const route = useRoute()
  const {isSelect} = useSelect()
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'))

  const breadCrumbs: BreadCrumb[] = useMemo(() => {
    let breadCrumbs: BreadCrumb[] = []

    route.fullMatch.forEach((item, index) => {
      const content =
        item.route.breadcrumb === undefined
          ? item.path
          : typeof item.route.breadcrumb === 'function'
            ? item.route.breadcrumb(route)
            : item.route.breadcrumb
      if (index == 0) {
        breadCrumbs.push({
          link: '/',
          component: isSelect ? (
            ''
          ) : (
            <IconButton
              component={RouterLink}
              key='home'
              to='/'
              size='small'
              color='primary'
            >
              {isSmallScreen ? (
                <Logo size={30} />
              ) : (
                <HomeIcon sx={{fontSize: '1em'}} />
              )}
            </IconButton>
          ),
        })
      } else if (isArray(content)) {
        breadCrumbs = breadCrumbs.concat(content as BreadCrumb[])
      } else {
        breadCrumbs.push({
          link: route.fullMatch
            .slice(0, index + 1)
            .map((match) => match.path)
            .map(encodeURIComponent)
            .join('/'),
          component: content,
        })
      }
    })
    return breadCrumbs
  }, [route, isSelect, isSmallScreen])

  return (
    <MUIBreadcrumbs aria-label='breadcrumb'>
      {breadCrumbs.map((item, index) => {
        const isLast = index == breadCrumbs.length - 1
        return isLast || isSelect ? (
          <span key={index}>{item.component}</span>
        ) : (
          <RouterLink key={index} to={item.link || '/'}>
            <Link>{item.component}</Link>
          </RouterLink>
        )
      })}
    </MUIBreadcrumbs>
  )
}
