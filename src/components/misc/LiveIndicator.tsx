import Box, {BoxProps} from '@mui/material/Box'
import {useTheme} from '@mui/material/styles'
import {keyframes} from '@mui/system'

const ping = keyframes`
  0%   { transform: scale(1);   opacity: 0.8; }
  80%  { transform: scale(2.2); opacity: 0;   }
  100% { transform: scale(2.2); opacity: 0;   }
`

interface LiveIndicatorProps extends BoxProps {
  indicatorColor?: 'info' | 'success' | 'warning' | 'error'
  size?: number
}

export default function LiveIndicator({
  indicatorColor = 'info',
  size = 9,
  ...props
}: LiveIndicatorProps) {
  const theme = useTheme()
  const dotColor =
    theme.palette.mode === 'dark'
      ? theme.palette[indicatorColor].light
      : theme.palette[indicatorColor].main

  return (
    <Box
      component='span'
      {...props}
      sx={{
        position: 'relative',
        display: 'inline-flex',
        width: size,
        height: size,
        flexShrink: 0,
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          backgroundColor: dotColor,
          opacity: theme.palette.mode === 'dark' ? 0.45 : 0.28,
          animation: `${ping} 1.4s cubic-bezier(0, 0, 0.2, 1) infinite`,
        },
        '&::after': {
          content: '""',
          position: 'relative',
          display: 'block',
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          backgroundColor: dotColor,
        },
        ...props.sx,
      }}
    />
  )
}
