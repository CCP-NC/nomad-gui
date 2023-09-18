import {PageTitle} from '../../components/page/Page'
import {ThemeSettings} from '../../components/Theme'
import {Route} from '../../hooks/useRoute'
import DevPage from './DevPage'
import PageExample from './PageExample'
import ValueExamples from './ValueExamples'

const devRoute: Route = {
  path: 'dev',
  component: DevPage,
  children: [
    {
      path: 'page',
      component: PageExample,
    },
    {
      path: 'value',
      component: ValueExamples,
    },
    {
      path: 'theme',
      component: () => (
        <>
          <PageTitle title='Theme settings' />
          <ThemeSettings />
        </>
      ),
    },
  ],
}

export default devRoute
