import {createFileRoute} from '@tanstack/react-router'

import ApisPage from '../../pages/apis/ApisPage'

export const Route = createFileRoute('/apis/')({
  component: ApisPage,
})
