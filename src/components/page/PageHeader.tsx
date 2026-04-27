import {Box, Typography} from '@mui/material'
import {styled} from '@mui/material/styles'
import {PropsWithChildren, ReactNode} from 'react'

import {SxProps} from '../../utils/types'
import Value from '../values/containers/Value'
import Text from '../values/primitives/Text'
import PageContainer from './PageContainer'

const PageHeaderRoot = styled('div', {
  name: 'PageHeader',
  slot: 'root',
})(() => ({
  width: '100%',
}))

const PageHeaderContent = styled('div', {
  name: 'PageHeader',
  slot: 'content',
})(({theme}) => ({
  display: 'flex',
  width: '100%',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: theme.spacing(2),
}))

const PageHeaderTitle = styled('div', {
  name: 'PageHeader',
  slot: 'title',
})({
  flexGrow: 1,
})

const PageHeaderActions = styled('div', {
  name: 'PageHeader',
  slot: 'actions',
})(({theme}) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing(2),
}))

export type PageHeaderProps = {
  /** The title value */
  value?: string | ReactNode
  /** The title label shown above the value */
  label?: string
  /** The subtitle of the page or part of the page, shown below the title. */
  subtitle?: string | ReactNode
  /** Additional actions shown right of the title */
  actions?: ReactNode | ReactNode[]
  /** If this title should be sticky and let the content scroll under it */
  sticky?: boolean
  /** The variant to apply to the page title */
  variant?: 'h1' | 'h2' | 'h3' | 'standard'
}

/**
 * Component that creates a page header with title, subtitle and actions.
 * Can be used at the top of a page or as section headers within a page.
 */
export const PageHeader = ({
  label,
  value,
  subtitle,
  actions,
  variant = 'h2',
  sx = [],
}: PropsWithChildren & PageHeaderProps & SxProps) => (
  <Box
    sx={{
      display: 'flex',
      width: '100%',
      bgcolor: 'background.paper',
      borderBottom: 1,
      borderColor: 'divider',
    }}
  >
    <PageContainer sx={{py: 1}}>
      <PageHeaderRoot sx={sx}>
        <PageHeaderContent>
          <PageHeaderTitle sx={{mt: label ? 0 : -1}}>
            <Value label={label} value={value} fullWidth>
              <Text variant={variant} />
            </Value>
          </PageHeaderTitle>
          {actions && <PageHeaderActions>{actions}</PageHeaderActions>}
        </PageHeaderContent>
        {subtitle && (
          <Typography color='text.secondary' sx={{mt: -0.5}}>
            {subtitle}
          </Typography>
        )}
      </PageHeaderRoot>
    </PageContainer>
  </Box>
)
