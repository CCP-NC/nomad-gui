import {MenuItem, MenuList} from '@mui/material'
import {Link} from 'wouter'

import Development from '../../docs/development.mdx'
import Page, {PageTitle} from '../components/page/Page'
import {ThemeSettings} from '../components/theme/Theme'
import {Outlet, Route, useRoute} from '../hooks/useRoute'
import {components} from '../utils/mdx/components'
import ExampleMDX from '../utils/mdx/example.mdx'

type SitemapEntry = {
  path: string
  menu?: string
  component: React.FC<object>
}

const sitemap: SitemapEntry[] = [
  {
    path: 'docs',
    menu: 'Development',
    component: () => <Development components={components} />,
  },
  {
    path: 'mdx',
    menu: 'MDX example',
    component: () => <ExampleMDX components={components} />,
  },
  {
    path: 'theme',
    menu: 'Theme settings',
    component: () => (
      <>
        <PageTitle>Theme settings</PageTitle>
        <ThemeSettings />
      </>
    ),
  },
]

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
