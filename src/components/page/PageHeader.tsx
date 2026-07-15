import {Box, SxProps as MuiSxProps, Typography} from '@mui/material'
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

export const PageHeaderTitle = styled('div', {
  name: 'PageHeader',
  slot: 'title',
})({
  flexGrow: 1,
})

export type PageHeaderValueTitleProps = {
  value?: string
  label?: string
  mt?: number
}

export const PageHeaderValueTitle = ({
  value,
  label,
  mt = -1,
}: PageHeaderValueTitleProps) => (
  <PageHeaderTitle sx={{mt}}>
    <Value label={label} value={value} fullWidth>
      <Text variant='h2' />
    </Value>
  </PageHeaderTitle>
)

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
  /** Composed title content shown on the left side of the header. */
  title: ReactNode
  /** The subtitle of the page or part of the page, shown below the title. */
  subtitle?: string | ReactNode
  /** Additional actions shown right of the title */
  actions?: ReactNode | ReactNode[]
  /** Additional styling for the outer Box. */
  outerBoxSx?: SxProps['sx']
  /** Additional styling for the PageContainer. */
  pageContainerSx?: MuiSxProps
}

/**
 * Component that creates a page header with title, subtitle and actions.
 * Can be used at the top of a page or as section headers within a page.
 */
export const PageHeader = ({
  title,
  subtitle,
  actions,
  sx = [],
  outerBoxSx = [],
  pageContainerSx = [],
}: PropsWithChildren & PageHeaderProps & SxProps) => {
  return (
    <Box
      sx={{
        display: 'flex',
        width: '100%',
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        ...outerBoxSx,
      }}
    >
      <PageContainer sx={{py: 1, ...pageContainerSx}}>
        <PageHeaderRoot sx={sx}>
          <PageHeaderContent>
            {title}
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
}
