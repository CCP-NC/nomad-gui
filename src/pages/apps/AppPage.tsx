import {Alert} from '@mui/material'
import {useEffect, useState} from 'react'

import Page from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import {useApp} from '../../hooks/useApp'
import {SearchContext} from '../../legacy/components/search/SearchContext'
import SearchPage from '../../legacy/components/search/SearchPage.jsx'

export default function AppPage() {
  const {match, index} = useRoute()
  const appPath = match[index].path
  const {data, error} = useApp(appPath)
  const [loading, setLoading] = useState(true)

  // TODO: This is a workaround for the issue that the SearchPage styles are not rendered
  // correctly if we don't delay the loading for one tick.
  useEffect(() => {
    if (data) setLoading(false)
  }, [data])

  return (
    <Page maxWidth='unset' fullheight disablePadding disableBreadcrumbsBorder>
      {error && <Alert severity='error'>{error.message}</Alert>}
      {!loading && data && (
        /* @ts-expect-error TS cannot figure out the props of SearchContext because it comes from a legacy JS code */
        <SearchContext
          resource={data.app.resource}
          initialPagination={data.app.pagination}
          initialColumns={data.app.columns}
          initialRows={data.app.rows}
          initialMenu={data.app.menu}
          initialSearchQuantities={data.searchQuantities}
          initialFiltersLocked={data.app.filters_locked}
          initialDashboard={data.app?.dashboard}
          initialSearchSyntaxes={data.app?.search_syntaxes}
          id={data.app?.path}
        >
          <SearchPage />
        </SearchContext>
      )}
    </Page>
  )
}
