import {useSuspenseQuery} from '@tanstack/react-query'

import {getAppQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {SearchContext} from '../../legacy/components/search/SearchContext'
import SearchPage from '../../legacy/components/search/SearchPage.jsx'
import {Route as appRoute} from '../../routes/apps/$appPath.index'

export default function AppPage() {
  const api = useApi()
  const {appPath} = appRoute.useParams()
  const {data} = useSuspenseQuery(getAppQuery(api, appPath))

  return (
    <Page disablePadding maxWidth='unset' fullHeight>
      <PageContent disablePadding fullHeight sx={{mt: 1.5}}>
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
      </PageContent>
    </Page>
  )
}
