import {createFileRoute, redirect} from '@tanstack/react-router'

import {getDatasetOptionsByDoi} from '../../api/queries'

export const Route = createFileRoute('/datasets/doi/$')({
  beforeLoad: async ({params, context}) => {
    const datasetsResponse = await context.queryClient.fetchQuery(
      getDatasetOptionsByDoi(context.api, params._splat!),
    )
    throw redirect({
      to: '/datasets/$datasetId',
      params: {datasetId: datasetsResponse.data[0].dataset_id!},
    })
  },
})
