import {createFileRoute} from '@tanstack/react-router'

import ActionInstanceConversation from '../../../pages/actions/ActionInstanceConversation'

export const Route = createFileRoute('/actions/$instanceId/conversation')({
  component: ActionInstanceConversation,
})
