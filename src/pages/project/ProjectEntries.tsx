import {useSuspenseQuery} from '@tanstack/react-query'

import {PageTitle} from '../../components/page/Page'
import useApi from '../../hooks/useApi'
import {SearchContext} from '../../legacy/components/search/SearchContext'
import SearchPage from '../../legacy/components/search/SearchPage'
import {getDefaultAppQuery} from '../../queries/queries'
import {Route as projectEntriesRoute} from '../../routes/projects/$projectId/entries.index'

export default function ProjectEntries() {
  const {projectId} = projectEntriesRoute.useParams()
  const api = useApi()
  const {data} = useSuspenseQuery(getDefaultAppQuery(api!, projectId))

  return (
    <>
      <PageTitle title='Project entries' />
      {data && (
        /* @ts-expect-error TS cannot figure out the props of SearchContext because it comes from a legacy JS code */
        <SearchContext
          resource={data.app.resource}
          initialPagination={data.app.pagination}
          initialColumns={data.app.columns}
          initialRows={data.app.rows}
          initialMenu={data.app.menu}
          initialSearchQuantities={data.searchQuantities}
          initialFiltersLocked={data.app.filters_locked}
          initialDashboard={data.app.dashboard}
          initialSearchSyntaxes={data.app.search_syntaxes}
          id={data.app.path}
        >
          {/* @ts-expect-error TS cannot figure out the props of SearchPage because it comes from a legacy JS code */}
          <SearchPage variant='condensed' />
        </SearchContext>
      )}
    </>
  )
}
