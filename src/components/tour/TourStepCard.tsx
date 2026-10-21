import {
  Button,
  Card,
  CardActions,
  CardContent,
  Checkbox,
  Divider,
  FormControlLabel,
  Stack,
  Typography,
  useTheme,
} from '@mui/material'
import {useEffect, useState} from 'react'

import {CardHeader} from '../cards/CardHeader'
import {NavigateBeforeIcon, NavigateNextIcon} from '../misc/icons'
import {getTourCardMaxWidth} from './cardLayout'
import {useTour} from './useTour'

type TourStepCardProps = {
  /**
   * Maximum height of the card. The header and buttons stay visible and
   * the body scrolls if the content does not fit.
   */
  maxHeight?: number | string
}

export default function TourStepCard({
  maxHeight = 'calc(100dvh - 32px)',
}: TourStepCardProps) {
  const {
    activeTourId,
    currentStep,
    stepIndex,
    totalSteps,
    next,
    prev,
    skip,
    hasSeen,
    setHasSeen,
  } = useTour()
  const theme = useTheme()
  const [dontShowAgain, setDontShowAgain] = useState(() =>
    activeTourId ? hasSeen(activeTourId) : false,
  )

  // Mirror the checkbox into the provider's seen-state. Runs on mount
  // (so a user who never toggles the box still pins the default to
  // "show again" — otherwise finish() would silently persist it as
  // seen) and on every change.
  useEffect(() => {
    if (activeTourId && stepIndex === 0) {
      setHasSeen(activeTourId, dontShowAgain)
    }
  }, [activeTourId, stepIndex, setHasSeen, dontShowAgain])

  if (!currentStep) return null

  const isFirst = stepIndex === 0
  const isLast = stepIndex === totalSteps - 1

  // Mirror MUI Dialog: `maxWidth` caps the width; `fullWidth` makes the card stretch up
  // to that cap. Defaults match an `md` Dialog with `fullWidth`. `90vw` keeps the card on
  // screen on narrow viewports.
  const fullWidth = currentStep.fullWidth ?? true
  const maxWidthPx = getTourCardMaxWidth(currentStep, theme)
  const cappedMaxWidth = Number.isFinite(maxWidthPx)
    ? `min(${maxWidthPx}px, 90vw)`
    : '90vw'
  const widthSx = fullWidth ? cappedMaxWidth : undefined

  const title = currentStep.title
  const step = stepIndex + 1
  const nSteps = totalSteps

  return (
    <Card
      elevation={8}
      sx={{
        width: widthSx,
        maxWidth: cappedMaxWidth,
        maxHeight,
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'auto',
        p: 1,
      }}
      role='dialog'
      aria-modal='false'
      aria-label='Tour step'
    >
      {title && (
        <CardHeader
          disableDivider
          title={title}
          actions={
            <>
              {step != null && nSteps != null && (
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{
                    whiteSpace: 'nowrap',
                    minWidth: 0,
                  }}
                >
                  Step {step} of {nSteps}
                </Typography>
              )}
            </>
          }
        />
      )}
      <CardContent sx={{flex: '1 1 auto', minHeight: 0, overflowY: 'auto'}}>
        {typeof currentStep.body === 'string' ? (
          <Typography color='text.primary'>{currentStep.body}</Typography>
        ) : (
          currentStep.body
        )}
      </CardContent>
      {stepIndex == 0 && (
        <Stack spacing={1} alignItems='center' sx={{px: 2, pb: 1}}>
          <Button onClick={next} variant='contained' fullWidth>
            Let&apos;s take a tour
          </Button>
          <Button onClick={skip} color='text'>
            Skip tour
          </Button>
          <FormControlLabel
            control={
              <Checkbox
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
              />
            }
            label="Don't show this again"
          />
        </Stack>
      )}
      {stepIndex !== 0 && (
        <>
          <Divider />
          <CardActions sx={{justifyContent: 'space-between'}}>
            <Button onClick={skip} color='text'>
              Skip tour
            </Button>
            <Stack direction='row' spacing={1}>
              <Button
                onClick={prev}
                disabled={isFirst}
                startIcon={<NavigateBeforeIcon />}
              >
                Back
              </Button>
              <Button
                variant='contained'
                onClick={next}
                autoFocus
                endIcon={<NavigateNextIcon />}
              >
                {isLast ? 'Finish' : 'Next'}
              </Button>
            </Stack>
          </CardActions>
        </>
      )}
    </Card>
  )
}
