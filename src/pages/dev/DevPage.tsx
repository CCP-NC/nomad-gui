import {MenuItem, MenuList} from '@mui/material'

import Page, {PageTitle} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import devRoute, {sitemap} from './devRoute'

export default function DevPage() {
  const {isLeaf, url} = useRoute()

  const navigation = (
    <MenuList>
      {devRoute.children?.map((route) => (
        <MenuItem
          key={route.path}
          component={Link}
          to={url({path: route.path})}
        >
          {sitemap.find((entry) => entry.path === route.path)?.menu ||
            route.path}
        </MenuItem>
      ))}
    </MenuList>
  )
  return (
    <Page navigation={navigation}>
      {isLeaf ? (
        <PageTitle
          title='A development sandbox'
          subtitle='Here we can demo, develop, and test components.'
        />
      ) : (
        <Outlet />
      )}
    </Page>
  )
}
