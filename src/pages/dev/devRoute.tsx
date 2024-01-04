import {Box, Button} from '@mui/material'

import Development from '../../../docs/development.mdx'
import Link from '../../components/routing/Link'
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
  {
    path: 'routing',
    menu: 'Routing',
    component: () => (
      <Box sx={{display: 'flex', flexDirection: 'row', gap: 2}}>
        <Button component={Link} to='/does/not/exist' variant='contained'>
          No route
        </Button>
        <Button
          component={Link}
          to='/uploads/missing/files'
          variant='contained'
        >
          Missing upload
        </Button>
      </Box>
    ),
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
