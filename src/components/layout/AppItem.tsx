import {Alert, Box, Skeleton} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {useCallback, useMemo} from 'react'

import {getValidatedAppOptions} from '../../api/appQueries'
import useApi from '../../api/useApi'
import {App as AppConfig} from '../../models/configModels'
import {EntryResponse} from '../../models/graphResponseModels'
import useArchive from '../archive/useArchive'
import {SearchContext} from '../search/SearchContext'
import SearchPage from '../search/SearchPage'
import {AbstractItem, LayoutItem} from './Layout'
import {resolveBindings} from './appBindings'

export type App = AbstractItem & {
  type: 'app'
  /**
   * The app configuration to display. It is defined inline here instead of
   * referring to an app registered in the backend, and is sent to the API for
   * validation before use.
   *
   * The configuration may contain bindings that refer to the archive of the entry
   * that is being viewed, see `appBindings`.
   */
  app: AppConfig
}

/**
 * Displays a full app, i.e. the same search interface that is shown on the app
 * pages. The app is shown in its condensed form: the filter sidebar is hidden and
 * the app does not create a scroll container of its own, but grows to fit the
 * surrounding layout item instead.
 */
export default function AppItem({layout}: {layout: LayoutItem}) {
  const {app} = layout as App
  const api = useApi()
  // The unresolved configuration is validated, so that the same result can be
  // reused for every entry. The API leaves the bindings as they are, but still
  // resolves the search quantities that e.g. the locked filters refer to.
  const {data, isError} = useQuery(getValidatedAppOptions(api, app))
  const archive = useArchive()

  // The archive is not subscribed to here: layout items are only mounted once the
  // data they requested has been fetched, and the search context reads its
  // configuration only once when it is mounted.
  const {config, unresolved} = useMemo(
    () => resolveBindings(data?.app, (path: string) => archive.getValue(path)),
    [data?.app, archive],
  )

  // The default row links are relative, which does not resolve to an entry from
  // the page that contains this layout. The app defined here is not registered in
  // the backend and has no page of its own to link to either, so results are
  // opened in the generic entries app instead.
  const getRowLink = useCallback(
    (row: EntryResponse) => ({to: `/apps/entries/${row.entry_id}`}),
    [],
  )

  if (isError) {
    return <Alert severity='error'>Could not load app.</Alert>
  }

  if (!data || !config) {
    return <Skeleton variant='rounded' width='100%' height='400px' />
  }

  // Displaying the app with a partially resolved configuration could show results
  // that are not filtered the way the layout intends.
  if (unresolved.length) {
    return (
      <Alert severity='info'>
        {`No data available for: ${unresolved.join(', ')}.`}
      </Alert>
    )
  }

  return (
    <Box sx={{width: '100%'}}>
      <SearchContext
        initialPagination={config.pagination}
        initialColumns={config.columns}
        initialRows={config.rows}
        initialMenu={config.menu}
        initialSearchQuantities={data.searchQuantities}
        initialFiltersLocked={config.filters_locked}
        initialDashboard={config.dashboard}
        initialSearchSyntaxes={config.search_syntaxes}
        initialRequired={config.required}
        // TODO: Should be prefixed so that the search state stored for this app (e.g. the
        // suggestion history) does not clash with the app page using the same path. But
        // for now the prefixed variants don't map to any app, so search quantities cannot
        // be retrieved through the API.
        id={config.path}
      >
        {/* No SearchUrlSync: the page containing this layout owns the URL. */}
        <SearchPage variant='condensed' getRowLink={getRowLink} />
      </SearchContext>
    </Box>
  )
}
