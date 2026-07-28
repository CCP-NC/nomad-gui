import {createFileRoute} from '@tanstack/react-router'

import {getDatasetOptionsById} from '../../../api/queries'
import DatasetPage from '../../../pages/dataset/DatasetPage'
import {RouterContext} from '../../__root'

export const Route = createFileRoute('/datasets/$datasetId/')({
  component: DatasetPage,
  // The dataset page renders the expensive search interface and users cycle
  // between it and its entries: keep the rendered page alive across
  // navigations. See KeepAliveOutlet.
  staticData: {keepAlive: true},
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getDatasetOptionsById(routerContext.api, params.datasetId),
    )
  },
})
