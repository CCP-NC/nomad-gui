import {Link, Breadcrumbs as MUIBreadcrumbs} from '@mui/material'

import RouterLink from '../routing/Link'
import useRoute from '../routing/useRoute'

function Breadcrumbs() {
  const {fullMatch} = useRoute()
  return (
    <MUIBreadcrumbs aria-label='breadcrumb'>
      {fullMatch.map((item, index) => {
        if (index === 0) {
          return (
            <Link key={index} component={RouterLink} to='/'>
              home
            </Link>
          )
        }
        return (
          <Link
            key={index}
            component={RouterLink}
            to={fullMatch
              .slice(0, index + 1)
              .map((match) => match.path)
              .join('/')}
          >
            {item.route.breadcrumb === undefined
              ? item.path
              : typeof item.route.breadcrumb === 'string'
              ? item.route.breadcrumb
              : item.route.breadcrumb(item)}
          </Link>
        )
      })}
    </MUIBreadcrumbs>
  )
}

export default Breadcrumbs
