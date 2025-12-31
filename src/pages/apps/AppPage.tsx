import {useSuspenseQuery} from '@tanstack/react-query'

import Page from '../../components/page/Page'
import useApi from '../../hooks/useApi'
import {SearchContext} from '../../legacy/components/search/SearchContext'
import SearchPage from '../../legacy/components/search/SearchPage.jsx'
import {getAppQuery} from '../../queries/queries'
import {Route as appRoute} from '../../routes/apps/$appPath.index'

export default function AppPage() {
  const api = useApi()
  const {appPath} = appRoute.useParams()
  const {data} = useSuspenseQuery(getAppQuery(api, appPath))

  return (
    <Page maxWidth='unset' fullheight disablePadding disableBreadcrumbsBorder>
      {/* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */}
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
    </Page>
  )
}
