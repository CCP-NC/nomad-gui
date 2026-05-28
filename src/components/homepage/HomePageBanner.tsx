import {
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  Link,
  Stack,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {useLayoutEffect, useState} from 'react'
import {flushSync} from 'react-dom'
import {useResizeDetector} from 'react-resize-detector'

import {getLogoUrl} from '../../assets/utils'
import config from '../../config'
import {ENV} from '../../utils/env'
import Markdown from '../markdown/Markdown'
import {useTour} from '../tour/useTour'

const collapsedTextSize = '3em'
const collapsedTextSizeEm = 3
const clampStyle = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
} as const

export function HomePageBanner() {
  const theme = useTheme()
  const isXsScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const [expanded, setExpanded] = useState(false)
  const [clamped, setClamped] = useState(true)
  const [isOverflowing, setIsOverflowing] = useState(false)
  const {ref: textRef, width, height} = useResizeDetector<HTMLDivElement>()
  const {start} = useTour()

  useLayoutEffect(() => {
    const contentEl = textRef.current
    if (contentEl && clamped) {
      const fontSize =
        parseFloat(window.getComputedStyle(contentEl).fontSize) || 16
      const collapsedHeightPx = fontSize * collapsedTextSizeEm
      const overflow = contentEl.scrollHeight - collapsedHeightPx
      setIsOverflowing(overflow > 1)
    }
  }, [textRef, width, height, clamped])

  const description = config?.meta?.description || ''

  return (
    <Card sx={{mb: 2, overflow: 'hidden', position: 'relative'}}>
      <Stack direction='row' spacing={0}>
        <CardContent
          sx={{
            px: 4,
            py: 2,
            flex: 1,
            minWidth: 0,
            '&:last-child': {pb: 2},
          }}
        >
          <Stack direction='column' spacing={2} height='100%'>
            <Box
              component='img'
              src={getLogoUrl(
                theme.palette.mode === 'dark'
                  ? 'nomad_logo_full_dark.svg'
                  : 'nomad_logo_full_light.svg',
              )}
              alt='NOMAD'
              sx={{
                pt: 1,
                display: 'block',
                width: '300px',
                flexShrink: 0,
              }}
            />
            <Box sx={{flex: 1, minHeight: 0}}>
              <Collapse
                in={expanded}
                collapsedSize={collapsedTextSize}
                onEnter={() => flushSync(() => setClamped(false))}
                onExited={() => setClamped(true)}
              >
                <Box ref={textRef} sx={clamped ? clampStyle : undefined}>
                  <Markdown content={description} />
                </Box>
              </Collapse>
              {isOverflowing && (
                <Link
                  component='button'
                  variant='body2'
                  onClick={() => setExpanded((prev) => !prev)}
                  sx={{mt: 0.5}}
                >
                  {expanded ? 'Show less' : 'Show more'}
                </Link>
              )}
            </Box>
            <Stack direction='row' spacing={1} flexShrink={0}>
              <Tooltip title='Go to API dashboard'>
                <Button
                  href={`${ENV.API_URL}/extensions/docs`}
                  target='_blank'
                  variant='outlined'
                >
                  API
                </Button>
              </Tooltip>
              <Tooltip title='Visit the NOMAD documentation'>
                <Button
                  href={`${ENV.BASE_URL}/docs/`}
                  target='_blank'
                  variant='outlined'
                >
                  Documentation
                </Button>
              </Tooltip>
              <Tooltip title='Start a tour that introduces the user interface'>
                <Button
                  size='small'
                  onClick={() => start('home')}
                  aria-label='Show tour'
                >
                  Take a tour
                </Button>
              </Tooltip>
            </Stack>
          </Stack>
        </CardContent>
        {!isXsScreen && (
          <Box
            component='img'
            src={getLogoUrl(
              theme.palette.mode === 'dark'
                ? 'banner_dark.jpg'
                : 'banner_light.jpg',
            )}
            sx={{
              width: '35%',
              objectFit: 'cover',
              objectPosition: 'left center',
            }}
          />
        )}
      </Stack>
    </Card>
  )
}
