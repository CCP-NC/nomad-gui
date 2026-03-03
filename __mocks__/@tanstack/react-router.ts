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
export {useNavigate, Link, useParams, useLocation, useRouterState}
