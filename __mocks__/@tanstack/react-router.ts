import {Box as Link} from '@mui/system'

function useNavigate() {
  return (input) => {
    alert('navigate to: ' + input.to)
  }
}

function useParams() {
  return {projectId: 'example-project-id'}
}
function useLocation() {
  return {
    pathname: '/projects/example-project-id/files',
    search: '',
    hash: '',
  }
}
function useRouterState() {
  return false
}
function useSearch() {
  return {}
}
function useRouter() {
  return {invalidate: () => {}}
}
function Outlet() {
  return null
}
function RouterProvider() {
  return null
}
function createRouter(opts) {
  return opts
}
function createRootRoute(opts) {
  return opts
}
function createRootRouteWithContext() {
  return (opts) => opts
}
function createFileRoute(_path) {
  return (opts) => ({...opts, path: _path})
}
function redirect(opts) {
  return opts
}
export {
  useNavigate,
  Link,
  useParams,
  useLocation,
  useRouterState,
  useSearch,
  useRouter,
  Outlet,
  RouterProvider,
  createRouter,
  createRootRoute,
  createRootRouteWithContext,
  createFileRoute,
  redirect,
}
