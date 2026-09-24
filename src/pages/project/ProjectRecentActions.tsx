import {
  Box,
  Button,
  ButtonBase,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Popover,
  Stack,
  Theme,
  Typography,
  alpha,
} from '@mui/material'
import {useInfiniteQuery} from '@tanstack/react-query'
import {MouseEvent, useMemo, useState} from 'react'

import {getActionsOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import LiveIndicator from '../../components/misc/LiveIndicator'
import ProcessStatus from '../../components/misc/ProcessStatus'
import {ActionsIcon, CloseIcon, InfoIcon} from '../../components/misc/icons'
import {PAGE_MARGIN_LEFT} from '../../components/page/constants'
import useRefreshProjectQueriesOnActionSuccess from '../../hooks/useRefreshProjectQueriesOnActionSuccess'
import {formatDate} from '../../utils/date'
import ActionInstancePreviewDrawer from '../actions/ActionInstancePreviewDrawer'

const PROJECT_RECENT_ACTIONS_PAGE_SIZE = 5

function formatDateTime(value: string) {
  return formatDate(value)
}

type ProjectRecentActionsProps = {
  uploadId?: string
}

export default function ProjectRecentActions({
  uploadId,
}: ProjectRecentActionsProps) {
  const api = useApi()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [selectedActionInstanceId, setSelectedActionInstanceId] = useState<
    string | undefined
  >(undefined)
  const open = Boolean(anchorEl)

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useInfiniteQuery({
    ...getActionsOptions(api, {
      page_size: PROJECT_RECENT_ACTIONS_PAGE_SIZE,
      upload_id: uploadId,
    }),
    staleTime: 15 * 1000,
    refetchInterval: open ? 10 * 1000 : false,
  })

  const actions = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  )
  const pendingActionsCount = useMemo(
    () =>
      actions.filter(
        (action) => (action.signal_input_requests?.length ?? 0) > 0,
      ).length,
    [actions],
  )
  const hasPendingInput = pendingActionsCount > 0

  useRefreshProjectQueriesOnActionSuccess(actions, open)

  return (
    <>
      {/* Floats in the bottom left corner of the content area. Positioned
      against the app's content column (see `App.tsx`) instead of the viewport,
      so that it follows the main menu's dynamic width automatically. The left
      offset matches the page content padding, so the button lines up with the
      content above it. */}
      <Box
        sx={(theme: Theme) => ({
          position: 'absolute',
          left: theme.spacing(PAGE_MARGIN_LEFT),
          bottom: theme.spacing(3),
          zIndex: 1100,
        })}
      >
        <Button
          variant='contained'
          size='medium'
          startIcon={<ActionsIcon />}
          onClick={(event: MouseEvent<HTMLButtonElement>) =>
            setAnchorEl(event.currentTarget)
          }
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 700,
            px: 2.25,
          }}
        >
          <Stack direction='row' spacing={1} alignItems='center'>
            <Box component='span'>Recent Actions</Box>
            {hasPendingInput && <LiveIndicator />}
          </Stack>
        </Button>
      </Box>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{vertical: 'top', horizontal: 'left'}}
        transformOrigin={{vertical: 'bottom', horizontal: 'left'}}
        slotProps={{
          paper: {
            sx: {
              // Ensure a visible gap between the floating trigger and the popup.
              translate: '0 -8px',
            },
          },
        }}
      >
        <Box sx={{width: 460, maxWidth: 'calc(100vw - 32px)'}}>
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            sx={{px: 2, py: 1.5}}
          >
            <Stack direction='row' spacing={1} alignItems='center'>
              <ActionsIcon />
              <Typography variant='h6'>Recent Actions</Typography>
            </Stack>
            <IconButton size='small' onClick={() => setAnchorEl(null)}>
              <CloseIcon />
            </IconButton>
          </Stack>
          <Divider />

          <Box sx={{maxHeight: 420, overflowY: 'auto', overflowX: 'hidden'}}>
            {isLoading && (
              <Box sx={{py: 4, textAlign: 'center'}}>
                <CircularProgress size={22} />
              </Box>
            )}

            {!isLoading && error && (
              <Box sx={{p: 2}}>
                <Typography color='error'>
                  Failed to load recent actions: {error.message}
                </Typography>
              </Box>
            )}

            {!isLoading && !error && actions.length === 0 && (
              <Box sx={{p: 2}}>
                <Typography color='text.secondary'>
                  No recent actions for this project yet.
                </Typography>
              </Box>
            )}

            {!isLoading && !error && actions.length > 0 && (
              <Stack divider={<Divider />}>
                {actions.map((action) => {
                  const hasPendingRequests =
                    (action.signal_input_requests?.length ?? 0) > 0
                  const pendingRequest = action.signal_input_requests?.[0]
                  const requestSummary =
                    pendingRequest?.title ||
                    pendingRequest?.description ||
                    pendingRequest?.signal_fn_name

                  return (
                    <ButtonBase
                      key={action.action_instance_id}
                      onClick={() => {
                        setSelectedActionInstanceId(action.action_instance_id)
                        setAnchorEl(null)
                      }}
                      sx={{
                        width: '100%',
                        textAlign: 'left',
                        justifyContent: 'flex-start',
                        px: 2,
                        py: 1.25,
                        ...(hasPendingRequests && {
                          backgroundColor: (theme) =>
                            alpha(theme.palette.info.main, 0.05),
                          borderLeft: 3,
                          borderColor: 'info.main',
                        }),
                      }}
                    >
                      <Stack
                        direction='row'
                        spacing={1.25}
                        alignItems='center'
                        sx={{width: '100%', minWidth: 0}}
                      >
                        {hasPendingRequests ? (
                          <InfoIcon sx={{color: 'info.main', fontSize: 20}} />
                        ) : (
                          <ProcessStatus
                            entity={{process_status: action.status}}
                            variant='icon'
                          />
                        )}
                        <Box sx={{minWidth: 0, flex: 1}}>
                          <Stack
                            direction='row'
                            spacing={1}
                            alignItems='center'
                          >
                            <Typography
                              variant='body2'
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {action.action_id}
                            </Typography>
                            {hasPendingRequests && (
                              <Chip
                                size='small'
                                color='info'
                                label='Needs input'
                                sx={{height: 20, fontSize: 12, fontWeight: 700}}
                              />
                            )}
                          </Stack>
                          <Typography variant='caption' color='text.secondary'>
                            {formatDateTime(action.updated_at)}
                          </Typography>
                          {hasPendingRequests && requestSummary && (
                            <Typography
                              variant='caption'
                              sx={{
                                color: 'info.main',
                                display: 'block',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {requestSummary}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    </ButtonBase>
                  )
                })}
              </Stack>
            )}
          </Box>

          <Divider />
          <Box sx={{px: 1.5, py: 1, display: 'grid', gap: 1}}>
            <Button
              variant='outlined'
              size='small'
              onClick={() => void fetchNextPage()}
              disabled={isFetchingNextPage || !hasNextPage}
            >
              Load more
            </Button>
          </Box>
        </Box>
      </Popover>

      <ActionInstancePreviewDrawer
        instanceId={selectedActionInstanceId}
        open={!!selectedActionInstanceId}
        onClose={() => setSelectedActionInstanceId(undefined)}
      />
    </>
  )
}
