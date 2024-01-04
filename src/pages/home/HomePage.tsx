import Page from '../../components/page/Page'
import {components} from '../../utils/mdx/components'
import HomePageContent from './HomePageContent.mdx'

export default function Index() {
  return (
    <Page>
      <HomePageContent components={components} />
    </Page>
  )
}
