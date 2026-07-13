import {createFileRoute} from '@tanstack/react-router'

import {getArchiveOptions} from '../../../../../api/queries'
import EntryArchive from '../../../../../pages/entry/EntryArchive'
import {RouterContext} from '../../../../__root'

export const Route = createFileRoute('/apps/$appPath/$entryId/archive/$')({
  component: EntryArchive,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    try {
      return await routerContext.queryClient.ensureQueryData(
        getArchiveOptions(routerContext.api, params.entryId, params._splat!),
      )
    } catch (error) {
      if (
        (error as {name?: string})?.name === 'CanceledError' ||
        (error as {code?: string})?.code === 'ERR_CANCELED' ||
        (error as {message?: string})?.message === 'Request aborted'
      ) {
        return undefined
      }
      throw error
    }
  },
})
