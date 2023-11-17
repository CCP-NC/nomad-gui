import Development from '../../../docs/development.mdx'
import {Route} from '../../components/routing/types'
import {components} from '../../utils/mdx/components'
import ExampleMDX from '../../utils/mdx/example.mdx'

type SitemapEntry = {
  path: string
  menu?: string
  component: React.FC<object>
}

export const sitemap: SitemapEntry[] = [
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
]

const devRoute: Route = {
  path: 'dev',
  lazyComponent: async () => import('./DevPage'),
  children: [
    ...sitemap.map((entry) => ({
      path: entry.path,
      component: entry.component,
    })),
  ],
}

export default devRoute
