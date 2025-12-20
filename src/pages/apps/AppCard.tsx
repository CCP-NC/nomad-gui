import {useNavigate} from '@tanstack/react-router'

import InfoCard from '../../components/cards/InfoCard'
import {AppIcon} from '../../components/misc/icons'
import {App} from '../../models/configModels'
import {AppConfigAction, AppPinAction, AppReadmeAction} from './AppActions'

export type AppCardProps = {
  app: App
  pinned?: boolean
  onPin?: () => void
}

export default function AppCard({app, pinned, onPin}: AppCardProps) {
  const navigate = useNavigate()

  return (
    <InfoCard
      title={app.label}
      height={145}
      subheader={app.category}
      avatar={<AppIcon sx={{fontSize: '30px', color: 'primary.main'}} />}
      description={app.description}
      onClick={() => navigate({to: `/apps/${app.path}`})}
      actions={
        <>
          <AppConfigAction app={app} />
          <AppReadmeAction app={app} />
          <AppPinAction pinned={pinned} onPin={onPin} />
        </>
      }
    />
  )
}
