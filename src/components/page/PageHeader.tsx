import {Box, SxProps as MuiSxProps, Tooltip} from '@mui/material'
import {styled} from '@mui/material/styles'
import {PropsWithChildren, ReactNode} from 'react'

import {SxProps} from '../../utils/types'
import {InfoIcon} from '../misc/icons'
import Value from '../values/containers/Value'
import Text from '../values/primitives/Text'
import PageContainer from './PageContainer'

const PageHeaderRoot = styled('div', {
  name: 'PageHeader',
  slot: 'root',
})(({theme}) => ({
  width: '100%',
  // Matches Page's top padding so the title block sits centered above the line
  paddingBottom: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.divider}`,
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
  minWidth: 0,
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
  // The same negative margin below trims the line box's extra space evenly
  <PageHeaderTitle sx={{mt, mb: mt}}>
    <Value label={label} value={value} fullWidth>
      <Text variant='h1' />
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
  /** Description of the page, shown in a tooltip on an info icon by the title. */
  subtitle?: string | ReactNode
  /** Additional actions shown right of the title */
  actions?: ReactNode | ReactNode[]
  /** Additional styling for the outer Box. */
  outerBoxSx?: SxProps['sx']
  /** Additional styling for the PageContainer. */
  pageContainerSx?: MuiSxProps
  /** Hides the divider and spacing below the header, e.g. when embedded. */
  disableDivider?: boolean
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
  disableDivider,
}: PropsWithChildren & PageHeaderProps & SxProps) => {
  return (
    <Box
      sx={{
        display: 'flex',
        width: '100%',
        ...outerBoxSx,
      }}
    >
      <PageContainer sx={{...pageContainerSx}}>
        <PageHeaderRoot
          sx={[
            disableDivider && {paddingBottom: 0, borderBottom: 0},
            ...(Array.isArray(sx) ? sx : [sx]),
          ]}
        >
          <PageHeaderContent>
            {/* Grows in place of the title so the icon sits right after it */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-end',
                flexGrow: 1,
                minWidth: 0,
                gap: 1,
              }}
            >
              {title}
              {subtitle && (
                <Tooltip title={subtitle}>
                  <InfoIcon
                    tabIndex={0}
                    aria-label='Page description'
                    fontSize='small'
                    sx={{color: 'text.secondary', flexShrink: 0}}
                  />
                </Tooltip>
              )}
            </Box>
            {actions && <PageHeaderActions>{actions}</PageHeaderActions>}
          </PageHeaderContent>
        </PageHeaderRoot>
      </PageContainer>
    </Box>
  )
}
