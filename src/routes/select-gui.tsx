import {createFileRoute} from '@tanstack/react-router'

import SelectGuiPage from '../pages/select-gui/SelectGuiPage'
import {parseGuiDestinationSearch} from '../utils/guiUrls'

export const Route = createFileRoute('/select-gui')({
  component: SelectGuiPage,
  validateSearch: parseGuiDestinationSearch,
})
