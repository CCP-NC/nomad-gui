import {Link, Breadcrumbs as MUIBreadcrumbs} from '@mui/material'
import {Link as WouterLink} from 'wouter'
import useRoute from '../hooks/useRoute'

export default function Breadcrumbs() {
  const {route} = useRoute()
  return (
    <MUIBreadcrumbs aria-label='breadcrumb'>
      {route
        .filter((item) => !item.routeNode.noBreadcrumb)
        .map((item, index) => {
          return (
            <Link key={index} component={WouterLink} to={item.path}>
              {item.routeNode.label || item.key || '...'}
            </Link>
          )
        })}
    </MUIBreadcrumbs>
  )
}
