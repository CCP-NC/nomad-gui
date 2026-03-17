import {createFileRoute} from '@tanstack/react-router'

import ApiViewerPage from '../../pages/apis/ApiViewerPage'

export const Route = createFileRoute('/apis/$apiId')({
  component: ApiViewerPage,
})
