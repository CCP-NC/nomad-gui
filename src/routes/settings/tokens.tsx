import {createFileRoute} from '@tanstack/react-router'

import TokensSubpage from '../../pages/settings/TokensSubpage'

export const Route = createFileRoute('/settings/tokens')({
  component: TokensSubpage,
})
