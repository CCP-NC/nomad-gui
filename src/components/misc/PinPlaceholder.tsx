import {Box, Theme, Typography} from '@mui/material'

export default function PinPlaceholder({
  height,
  title,
}: {
  height?: number | string
  title?: string
}) {
  return (
    <Box
      sx={{
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 2,
        p: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: {height},
        backgroundColor: 'background.default',
        backgroundImage: (theme: Theme) =>
          `radial-gradient(${theme.palette.background.highlight} 2px, transparent 1px)`,
        backgroundSize: '20px 20px',
        mt: 1,
      }}
    >
      <Typography>{title}</Typography>
    </Box>
  )
}
