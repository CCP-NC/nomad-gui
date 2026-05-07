import {useSuspenseInfiniteQuery} from '@tanstack/react-query'
import {useState} from 'react'

import useApi from '../../api/useApi'
import ActionNewButton from '../../components/actions/ActionNewButton'
import ActionsInstanceTable from '../../components/actions/ActionsInstanceTable'
import {HistoryIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader, PageHeaderValueTitle} from '../../components/page/PageHeader'
import {getActionsInfiniteQuery} from '../../hooks/useActions'
import ActionInstancePreviewDrawer from './ActionInstancePreviewDrawer'

function ActionsPage() {
  const api = useApi()
  const {data, fetchNextPage, hasNextPage, isFetchingNextPage} =
    useSuspenseInfiniteQuery(getActionsInfiniteQuery(api))

  const [selectedActionInstanceId, setSelectedActionInstanceId] = useState<
    string | undefined
  >(undefined)

  const handleClosePreview = () => setSelectedActionInstanceId(undefined)

  // Flatten all fetched pages into a single array for the table.
  const actions = data.pages.flatMap((page) => page.items)
  const total = data.pages[0]?.total ?? 0

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='NOMAD Actions' />}
        subtitle='NOMAD Actions are a powerful tool to automate tasks and workflows. You
            can create new actions, view the existing ones, and manage their
            execution.'
      />
      <PageContent>
        <PageActions
          icon={<HistoryIcon color='primary' />}
          title='Action History'
          xs={{right: <ActionNewButton />}}
        />
        <ActionsInstanceTable
          actions={actions}
          total={total}
          fetchNextPage={fetchNextPage}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          selectedActionInstanceId={selectedActionInstanceId}
          onSelectActionInstance={setSelectedActionInstanceId}
        />
      </PageContent>
      <ActionInstancePreviewDrawer
        instanceId={selectedActionInstanceId}
        open={!!selectedActionInstanceId}
        onClose={handleClosePreview}
      />
    </Page>
  )
}

export default ActionsPage
