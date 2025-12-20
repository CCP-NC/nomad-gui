import {createFileRoute} from '@tanstack/react-router'

import UserPage from '../../pages/users/UserPage'

export const Route = createFileRoute('/users/$userId')({
  component: UserPage,
})
