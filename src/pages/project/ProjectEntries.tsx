import {useSuspenseQuery} from '@tanstack/react-query'

import {getDefaultAppQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {PageContent} from '../../components/page/PageContent'
import {SearchContext} from '../../legacy/components/search/SearchContext'
import SearchPage from '../../legacy/components/search/SearchPage'
import {Route as projectEntriesRoute} from '../../routes/projects/$projectId/entries.index'

export default function ProjectEntries() {
  const {projectId} = projectEntriesRoute.useParams()
  const api = useApi()
  const {data} = useSuspenseQuery(getDefaultAppQuery(api!, projectId))

  return (
    <PageContent sx={{mt: 1.5}}>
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
    </PageContent>
  )
}
