import Nav, {NavCurrent} from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import {components} from '../../utils/mdx/components'
import GroupsPageContent from './GroupsPageContent.mdx'

export default function GroupsPage() {
  const {url} = useRoute()

  return (
    <Page
      navigation={
        <Nav>
          <NavCurrent>
            <NavItem
              label='projects'
              component={Link}
              to={url({path: '../uploads'})}
            />
            <NavItem label='groups' selected />
          </NavCurrent>
        </Nav>
      }
    >
      <GroupsPageContent components={components} />
    </Page>
  )
}
