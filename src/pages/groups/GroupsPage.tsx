import {components} from '../../components/markdown/components'
import Nav from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import GroupsPageContent from './GroupsPageContent.mdx'

export default function GroupsPage() {
  const {url} = useRoute()

  return (
    <Page
      navigation={
        <Nav>
          <NavItem
            label='projects'
            component={Link}
            to={url({path: '../uploads'})}
          />
          <NavItem label='groups' selected />
        </Nav>
      }
    >
      <GroupsPageContent components={components} />
    </Page>
  )
}
