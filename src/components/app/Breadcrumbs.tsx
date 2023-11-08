import {Link, Breadcrumbs as MUIBreadcrumbs} from '@mui/material'
import {Link as WouterLink} from 'wouter'

import {useRoute} from '../../hooks/useRoute'

function Breadcrumbs() {
  const {fullMatch} = useRoute()
  return (
    <MUIBreadcrumbs aria-label='breadcrumb'>
      {fullMatch.map((item, index) => {
        if (index === 0) {
          return (
            <Link key={index} component={WouterLink} to='/'>
              home
            </Link>
          )
        }
        return (
          <Link
            key={index}
            component={WouterLink}
            to={fullMatch
              .slice(0, index + 1)
              .map((match) => match.path)
              .join('/')}
          >
            {item.path}
          </Link>
        )
      })}
    </MUIBreadcrumbs>
  )
}

export default Breadcrumbs
