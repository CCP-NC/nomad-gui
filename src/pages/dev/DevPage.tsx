import {MenuItem, MenuList} from '@mui/material'
import {Link} from 'wouter'
import Page, {PageTitle} from '../../components/page/Page'
import {Outlet, useRoute} from '../../hooks/useRoute'
import devRoute from './devRoute'

const menuLabels = {
  page: 'Page components',
  value: 'Value components',
  theme: 'Theme settings',
}

export default function () {
  const {isLeaf, relativePath, fullMatch} = useRoute()
  if (fullMatch[fullMatch.length - 1].path === 'page') {
    return <Outlet />
  }
  const navigation = (
    <MenuList>
      {devRoute.children?.map((route) => (
        <MenuItem
          key={route.path}
          component={Link}
          to={relativePath(route.path)}
        >
          {menuLabels[route.path as keyof typeof menuLabels]}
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
