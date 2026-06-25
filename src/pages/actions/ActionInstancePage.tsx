import {Box} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {Outlet} from '@tanstack/react-router'

import {
  getActionInstanceOptions,
  getActionInstanceRefetchInterval,
} from '../../api/queries'
import useApi from '../../api/useApi'
import ActionInstanceControls from '../../components/actions/ActionInstanceControls'
import {
  FormatListBulletedIcon,
  HistoryIcon,
  LogIcon,
} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import {ActionResponse} from '../../hooks/useActions'
import {Route as actionInstanceRoute} from '../../routes/actions/$instanceId'

function ActionInstancePage() {
  const api = useApi()
  const {instanceId} = actionInstanceRoute.useParams()
  const {data} = useQuery({
    ...getActionInstanceOptions(api!, instanceId),
    refetchInterval: (query) =>
      getActionInstanceRefetchInterval(
        (query.state.data as ActionResponse | undefined)?.status,
      ),
  })
  const hasConversationHistory =
    (data?.signal_inputs_submitted?.length ?? 0) > 0

  const basePath = `/actions/${instanceId}`

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value={data?.action_id ?? instanceId} />}
        subtitle={data?.action_instance_id}
        sx={{marginTop: 1.5, marginBottom: 1.5}}
        actions={
          data ? (
            <ActionInstanceControls
              instanceId={instanceId}
              actionId={data.action_id}
              status={data.status}
              inputData={data.input_data}
            />
          ) : undefined
        }
      />
      <PageTabs>
        <PageTab
          href={basePath}
          label='Overview'
          icon={<FormatListBulletedIcon />}
        />
        {hasConversationHistory && (
          <PageTab
            href={`${basePath}/conversation`}
            label='Conversation History'
            icon={<HistoryIcon />}
          />
        )}
        <PageTab href={`${basePath}/logs`} label='Logs' icon={<LogIcon />} />
      </PageTabs>
      <PageContent>
        <Box sx={{pt: 3}}>
          <Outlet />
        </Box>
      </PageContent>
    </Page>
  )
}

export default ActionInstancePage
