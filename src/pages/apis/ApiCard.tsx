import InfoCard from '../../components/cards/InfoCard'
import {ApiIcon} from '../../components/misc/icons'
import {APIEntryPoint} from '../../models/configModels'
import {
  ApiConfigAction,
  ApiDocumentationAction,
  ApiOpenInNewTabAction,
  ApiPinAction,
  ApiViewAction,
} from './ApiActions'

export type ApiCardProps = {
  api: APIEntryPoint
  pinned?: boolean
  onPin?: () => void
}

export default function ApiCard({api, pinned, onPin}: ApiCardProps) {
  return (
    <InfoCard
      title={api.name}
      height={145}
      avatar={<ApiIcon sx={{fontSize: '30px', color: 'primary.main'}} />}
      description={api.description}
      actions={
        <>
          <ApiPinAction pinned={pinned} onPin={onPin} />
          <ApiConfigAction api={api} />
          <ApiDocumentationAction api={api} />
          <ApiOpenInNewTabAction api={api} />
          <ApiViewAction api={api} />
        </>
      }
    />
  )
}
