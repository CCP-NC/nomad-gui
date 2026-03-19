import {Box} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {Outlet} from '@tanstack/react-router'

import {getActionInstanceQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import ActionInstanceControls from '../../components/actions/ActionInstanceControls'
import {FormatListBulletedIcon, LogIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import {Route as actionInstanceRoute} from '../../routes/actions/$instanceId'

function ActionInstancePage() {
  const api = useApi()
  const {instanceId} = actionInstanceRoute.useParams()
  const {data} = useQuery(getActionInstanceQuery(api!, instanceId))

  const basePath = `/actions/${instanceId}`

  return (
    <Page>
      <PageHeader
        value={data?.action_id ?? instanceId}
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
