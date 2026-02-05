import {Box} from '@mui/material'
import type {Decorator} from '@storybook/react-vite'
import {
  RouterProvider,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'

/**
 * Decorator that wraps stories in a TanStack Router context.
 * Required for components that use router hooks like useLocation or Link.
 */
export const withRouter: Decorator = (Story) => {
  const rootRoute = createRootRoute({
    component: () => (
      <Box sx={{width: '100%'}}>
        <Story />
      </Box>
    ),
  })
  const router = createRouter({routeTree: rootRoute})

  return <RouterProvider router={router} />
}
