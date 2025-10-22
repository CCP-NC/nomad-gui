import {Alert} from '@mui/material'
import {useEffect, useMemo, useState} from 'react'

import {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import {AppModel, useValidatedApp} from '../../hooks/useApp'
import {SearchContext} from '../../legacy/components/search/SearchContext'
import SearchPage from '../../legacy/components/search/SearchPage'

export default function UploadEntries() {
  const uploadId = useRoute()?.fullMatch?.[2]?.params?.uploadId
  const defaultApp = useMemo(() => {
    return {
      label: 'Project Entries',
      path: 'entries',
      category: 'All',
      pagination: {
        order_by: 'entry_create_time',
        order: 'desc',
        page_size: 20,
      },
      columns: [
        {
          search_quantity: 'entry_create_time',
          selected: true,
          align: 'left',
        },
        {
          search_quantity: 'entry_name',
          selected: true,
          align: 'left',
        },
        {
          search_quantity: 'mainfile',
          selected: true,
          align: 'left',
        },
        {
          search_quantity: 'entry_id',
          selected: true,
          align: 'left',
        },
      ],
      filters_locked: {
        upload_id: [uploadId],
      },
    }
  }, [uploadId])

  const {data, error} = useValidatedApp(defaultApp as unknown as AppModel)

  const [loading, setLoading] = useState(true)

  // TODO: This is a workaround for the issue that the SearchPage styles are not rendered
  // correctly if we don't delay the loading for one tick.
  useEffect(() => {
    if (data) setLoading(false)
  }, [data])

  return (
    <>
      <PageTitle title='Project entries' />
      {error && <Alert severity='error'>{error.message}</Alert>}
      {data && !loading && (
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
