import {
  Box,
  Divider as MUIDivider,
  CardHeader as MUIHeader,
  Typography,
  TypographyProps,
} from '@mui/material'

export type CardHeaderProps = {
  title: React.ReactNode
  depth?: number
  actions?: React.ReactNode
  disableDivider?: boolean
}

export const CardHeader = ({
  title,
  depth = 0,
  disableDivider,
  actions,
}: CardHeaderProps) => {
  return (
    <>
      <MUIHeader
        sx={{
          py: depth === 0 ? 1 : 0,
          px: depth === 0 ? 2 : 0,
          pb: disableDivider ? 0 : 'unset',
          '.MuiCardHeader-action': {
            mr: 0,
            alignSelf: 'center',
          },
        }}
        title={
          typeof title === 'string' ? (
            <Typography
              variant={
                `h${Math.min(Math.max(depth + 2, 1), 6)}` as TypographyProps['variant']
              }
            >
              {title}
            </Typography>
          ) : (
            <Box>{title}</Box>
          )
        }
        action={actions}
      />
      {depth === 0 && !disableDivider && <MUIDivider />}
    </>
  )
}
