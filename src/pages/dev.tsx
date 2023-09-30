import {MenuItem, MenuList} from '@mui/material'
import sitemap from 'virtual:sitemap'
import {Link} from 'wouter'
import Page, {PageTitle} from '../components/page/Page'
import {Outlet, Route, useRoute} from '../hooks/useRoute'

export const devRoute: Route = {
  path: 'dev',
  component: DevPage,
  children: [
    ...sitemap.map((entry) => ({
      path: entry.path,
      component: entry.component,
    })),
  ],
}

function DevPage() {
  const {isLeaf, relativePath} = useRoute()

  const navigation = (
    <MenuList>
      {devRoute.children?.map((route) => (
        <MenuItem
          key={route.path}
          component={Link}
          to={relativePath(route.path)}
        >
          {sitemap.find((entry) => entry.path === route.path)?.menu ||
            route.path}
        </MenuItem>
      ))}
    </MenuList>
  )
  return (
    <Page
      navigation={navigation}
      sx={{
        '& .NomadPage-navigation': {
          padding: 0,
        },
      }}
    >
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
