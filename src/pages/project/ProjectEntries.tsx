import {useSuspenseQuery} from '@tanstack/react-query'
import {useSearch} from '@tanstack/react-router'
import {useState} from 'react'

import {getDefaultAppOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {PageContent} from '../../components/page/PageContent'
import {SearchContext} from '../../components/search/SearchContext'
import SearchPage from '../../components/search/SearchPage'
import {SearchUrlSync} from '../../components/search/SearchUrlSync'
import {Route as projectEntriesRoute} from '../../routes/projects/$projectId/entries.index'

export default function ProjectEntries() {
  const {projectId} = projectEntriesRoute.useParams()
  const api = useApi()
  const {data} = useSuspenseQuery(getDefaultAppOptions(api!, [projectId]))
  const searchParams = useSearch({strict: false})
  const [initialSearchParams] = useState(() => searchParams)

  return (
    <PageContent sx={{mt: 1.5}}>
      {data && (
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
          <SearchPage variant='condensed' />
        </SearchContext>
      )}
    </PageContent>
  )
}
