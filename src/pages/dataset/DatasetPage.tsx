import {useSuspenseQuery} from '@tanstack/react-query'
import {useSearch} from '@tanstack/react-router'
import {useState} from 'react'

import {getAppOptions} from '../../api/appQueries'
import {getDatasetOptionsById} from '../../api/queries'
import useApi from '../../api/useApi'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {DoiChip} from '../../components/project/DoiChip'
import {SearchContext} from '../../components/search/SearchContext'
import SearchPage from '../../components/search/SearchPage'
import {SearchUrlSync} from '../../components/search/SearchUrlSync'
import {Route as datasetRoute} from '../../routes/datasets/$datasetId'

export default function DatasetPage() {
  const api = useApi()
  const {datasetId} = datasetRoute.useParams()
  const {data: dataset} = useSuspenseQuery(
    getDatasetOptionsById(api!, datasetId),
  )
  const {data} = useSuspenseQuery(getAppOptions(api, 'entries'))
  const searchParams = useSearch({strict: false})
  const [initialSearchParams] = useState(() => searchParams)
  const initialFiltersLocked = {
    ...data.app.filters_locked,
    'datasets.dataset_id': datasetId,
  }

  return (
    <Page disablePadding maxWidth='unset' fullHeight>
      <PageContent disablePadding fullHeight>
        <SearchContext
          initialPagination={data.app.pagination}
          initialColumns={data.app.columns}
          initialRows={data.app.rows}
          initialMenu={data.app.menu}
          initialSearchQuantities={data.searchQuantities}
          initialFiltersLocked={initialFiltersLocked}
          initialDashboard={data.app.dashboard}
          initialSearchSyntaxes={data.app.search_syntaxes}
          initialFilterValues={initialSearchParams}
          id={data.app.path}
        >
          <SearchUrlSync />
          <SearchPage
            headerBoxSx={{mb: 0}}
            header={
              <PageHeader
                disableDivider
                outerBoxSx={{background: 'transparent', borderBottom: 0}}
                pageContainerSx={{px: 0}}
                title={<PageHeaderValueTitle value={dataset.dataset_name} />}
                subtitle='Dataset: selection of entries from one or more uploads.'
                actions={dataset.doi && <DoiChip doiId={dataset.doi} />}
              />
            }
          />
        </SearchContext>
      </PageContent>
    </Page>
  )
}
