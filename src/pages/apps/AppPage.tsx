import {useSuspenseQuery} from '@tanstack/react-query'
import {useEffect} from 'react'

import {getAppQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {SearchContext} from '../../components/search/SearchContext'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import SearchPage from '../../legacy/components/search/SearchPage.jsx'
import {Route as appRoute} from '../../routes/apps/$appPath.index'

export default function AppPage() {
  const api = useApi()
  const {appPath} = appRoute.useParams()
  const {data} = useSuspenseQuery(getAppQuery(api, appPath))
  const {add} = useRecent<RecentItemProps>('apps.recent')

  useEffect(() => {
    const basePath = `/apps/${appPath}`
    add(appPath, {
      id: appPath,
      title: data.app.label || appPath,
      path: basePath,
      lastVisited: new Date(),
    })
  }, [add, appPath, data])

  return (
    <Page disablePadding maxWidth='unset' fullHeight>
      <PageContent disablePadding fullHeight>
        <SearchContext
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
