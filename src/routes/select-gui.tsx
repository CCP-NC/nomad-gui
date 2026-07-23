import {createFileRoute} from '@tanstack/react-router'

import SelectGuiPage from '../pages/select-gui/SelectGuiPage'

export const Route = createFileRoute('/select-gui')({
  component: SelectGuiPage,
})
