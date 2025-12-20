import {Link, Outlet, useLocation} from '@tanstack/react-router'

import Nav from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'

export default function SettingsPage() {
  const location = useLocation()
  const currentPath = location.pathname
  const basePath = `/settings`
  const tokensPath = `${basePath}/tokens`
  const appearancePath = `${basePath}/appearance`
  const isBasePath = currentPath === basePath
  const isTokensPath = currentPath === tokensPath
  const isAppearancePath = currentPath === appearancePath

  return (
    <Page
      navigation={
        <Nav>
          <NavItem
            label='profile'
            selected={isBasePath}
            highlighted={isBasePath}
            component={Link}
            to={basePath}
          />
          <NavItem
            label='tokens'
            selected={isTokensPath}
            highlighted={isTokensPath}
            component={Link}
            to={tokensPath}
          />
          <NavItem
            label='appearance'
            selected={isAppearancePath}
            highlighted={isAppearancePath}
            component={Link}
            to={appearancePath}
          />
        </Nav>
      }
    >
      <Outlet />
    </Page>
  )
}
