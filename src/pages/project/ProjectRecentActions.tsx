import {
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  Divider,
  IconButton,
  Popover,
  Stack,
  Typography,
} from '@mui/material'
import {useInfiniteQuery} from '@tanstack/react-query'
import {MouseEvent, useMemo, useState} from 'react'

import useApi from '../../api/useApi'
import ProcessStatus from '../../components/misc/ProcessStatus'
import {ActionsIcon, CloseIcon} from '../../components/misc/icons'
import {getActionsInfiniteQuery} from '../../hooks/useActions'
import ActionInstancePreviewDrawer from '../actions/ActionInstancePreviewDrawer'

const PROJECT_RECENT_ACTIONS_PAGE_SIZE = 5

function formatDateTime(value: string) {
  return new Date(value).toLocaleString()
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
    ...getActionsInfiniteQuery(api, {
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

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          left: {xs: 16, sm: 88},
          bottom: {xs: 16, sm: 24},
          zIndex: 1301,
        }}
      >
        <Button
          variant='contained'
          size='medium'
          startIcon={<ActionsIcon />}
          onClick={(event: MouseEvent<HTMLButtonElement>) =>
            setAnchorEl(event.currentTarget)
          }
          sx={{borderRadius: 2}}
        >
          Recent Actions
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
                {actions.map((action) => (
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
                    }}
                  >
                    <Stack
                      direction='row'
                      spacing={1.25}
                      alignItems='center'
                      sx={{width: '100%', minWidth: 0}}
                    >
                      <ProcessStatus
                        entity={{process_status: action.status}}
                        variant='icon'
                      />
                      <Box sx={{minWidth: 0, flex: 1}}>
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
                        <Typography variant='caption' color='text.secondary'>
                          {formatDateTime(action.updated_at)}
                        </Typography>
                      </Box>
                    </Stack>
                  </ButtonBase>
                ))}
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
