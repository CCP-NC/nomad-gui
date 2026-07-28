import {useSuspenseQuery} from '@tanstack/react-query'
import {useSearch} from '@tanstack/react-router'
import {useEffect, useState} from 'react'

import {getAppOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {SearchContext} from '../../components/search/SearchContext'
import SearchPage from '../../components/search/SearchPage'
import {SearchUrlSync} from '../../components/search/SearchUrlSync'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import {Route as appRoute} from '../../routes/apps/$appPath.index'

export default function AppPage() {
  const api = useApi()
  const {appPath} = appRoute.useParams()
  const {data} = useSuspenseQuery(getAppOptions(api, appPath))
  const {add} = useRecent<RecentItemProps>('apps.recent')
  const searchParams = useSearch({strict: false})
  const [initialSearchParams] = useState(() => searchParams)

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
          initialDashboard={data.app.dashboard}
          initialSearchSyntaxes={data.app.search_syntaxes}
          initialFilterValues={initialSearchParams}
          initialRequired={data.app.required}
          id={data.app.path}
        >
          <SearchUrlSync />
          <SearchPage />
        </SearchContext>
      </PageContent>
    </Page>
  )
}
