import {IconButton, Tooltip} from '@mui/material'
import jmespath from 'jmespath'
import {isArray} from 'lodash-es'

import {parseJMESPath} from '../../legacy/utils'
import {LaunchIcon} from '../misc/icons'

export interface ActionConfig {
  path: string
  description?: string
}

export interface ActionURLProps<TData> {
  action: ActionConfig
  data: TData
}

/**
 * Used to retrieve a URL link from the row metadata and display a link icon
 * to that resource.
 */
export default function ActionURL<TData>({
  action,
  data,
}: ActionURLProps<TData>) {
  const {path} = parseJMESPath(action.path)
  let href = jmespath.search(data, path) as unknown
  href = isArray(href) ? href[0] : href

  const safeHref = typeof href === 'string' ? href : undefined

  return (
    <Tooltip title={action.description || ''}>
      <IconButton
        component='a'
        href={safeHref}
        target='_blank'
        rel='noopener noreferrer'
      >
        <LaunchIcon />
      </IconButton>
    </Tooltip>
  )
}
