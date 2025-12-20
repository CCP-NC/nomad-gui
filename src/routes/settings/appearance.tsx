import {createFileRoute} from '@tanstack/react-router'

import AppearanceSubpage from '../../pages/settings/AppearanceSubpage'

export const Route = createFileRoute('/settings/appearance')({
  component: AppearanceSubpage,
})
