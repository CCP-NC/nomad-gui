import {Link as MuiLink} from '@mui/material'
import React, {useMemo} from 'react'

import useRecent from '../../hooks/useRecent'
import {Scope} from '../../hooks/useStorage'
import {SxProps} from '../../utils/types'
import Link from '../values/Formats/Link/Link'
import Text from '../values/Formats/Text/Text'
import Value from '../values/Value/Value'
import NavItem from './NavItem'

export type RecentPage = {
  id: string
  name: string
  url: string
}

type RecentNavProps = {
  /**
   * The label of navigation bar
   */
  label: string
  /**
   * The recent items stored in the specified scope
   */
  scope: Scope
  /**
   * The recent items stored in the specified key in the scope
   */
  storageKey: string
}

/**
 * A component to display the recently visited pages
 */
export default function RecentNav(props: RecentNavProps & SxProps) {
  const {label, scope, storageKey, sx} = props
  const {recent} = useRecent<RecentPage>(scope, storageKey)
  const recentUploads = useMemo(() => recent(5), [recent])

  return (
    <NavItem expandable expanded label={label} sx={sx}>
      {recentUploads.map((recent) => (
        <Value key={recent.id} value={recent.name || recent.id} sx={{ml: 4}}>
          <Link component={MuiLink} href={recent.url}>
            <Text />
          </Link>
        </Value>
      ))}
    </NavItem>
  )
}
