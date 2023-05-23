import {Link, Breadcrumbs as MUIBreadcrumbs} from '@mui/material'
import {Link as WouterLink} from 'wouter'
import {useRoute} from '../hooks/useRoute'

export default function Breadcrumbs() {
  const {match} = useRoute()
  return (
    <MUIBreadcrumbs aria-label='breadcrumb'>
      {match.map((item, index) => {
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
            to={match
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
