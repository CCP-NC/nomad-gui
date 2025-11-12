import Nav from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'

export default function SettingsPage() {
  const {fullMatch, index, url} = useRoute()
  const leafPath = fullMatch[index + 1]?.path
  const tab = leafPath === '' ? 'profile' : leafPath
  const {isPage, pageVariant} = useSelect()

  return (
    <Page
      variant={pageVariant}
      navigation={
        <Nav>
          {isPage && (
            <NavItem
              label='profile'
              selected={tab === 'profile'}
              highlighted={tab === 'profile'}
              component={Link}
              to={url({path: 'profile'})}
            />
          )}
          {isPage && (
            <NavItem
              label='tokens'
              selected={tab === 'tokens'}
              highlighted={tab === 'tokens'}
              component={Link}
              to={url({path: 'tokens'})}
            />
          )}
          {isPage && (
            <NavItem
              label='appearance'
              selected={tab === 'appearance'}
              highlighted={tab === 'appearance'}
              component={Link}
              to={url({path: 'appearance'})}
            />
          )}
        </Nav>
      }
    >
      <Outlet />
    </Page>
  )
}
