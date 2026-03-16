import {createFileRoute} from '@tanstack/react-router'

import ActionInstancePage from '../../pages/actions/ActionInstancePage'

export const Route = createFileRoute('/actions/$instanceId')({
  component: ActionInstancePage,
})
