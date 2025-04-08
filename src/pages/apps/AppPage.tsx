import {Alert} from '@mui/material'
import {useEffect} from 'react'

import Page from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import {useApp} from '../../hooks/useApp'
import {SearchContext} from '../../legacy/components/search/SearchContext'
import SearchPage from '../../legacy/components/search/SearchPage.jsx'

export default function AppPage() {
  const {match, index} = useRoute()
  const appPath = match[index].path
  const {app, error} = useApp(appPath)

  useEffect(() => {
    return () => {
      // eslint-disable-next-line no-console
      console.log('AppPage component unmounted')
    }
  }, [])

  return (
    <Page fullwidth fullheight disablePadding>
      {error && <Alert severity='error'>{error}</Alert>}
      {app && (
        /* @ts-expect-error TS cannot figure out the props of SearchContext because it comes from a legacy JS code */
        <SearchContext
          resource={app.app.resource}
          initialPagination={app.app.pagination}
          initialColumns={app.app.columns}
          initialRows={app.app.rows}
          initialMenu={app.app.menu}
          initialSearchQuantities={app.searchQuantities}
          initialFiltersLocked={app.app.filters_locked}
          initialDashboard={app.app?.dashboard}
          initialSearchSyntaxes={app.app?.search_syntaxes}
          id={app.app?.path}
        >
          <SearchPage />
        </SearchContext>
      )}
    </Page>
  )
}
