import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import {DatePicker} from '@mui/x-date-pickers'
import {useMemo, useState} from 'react'

import {useCreatePersonalAccessToken} from '../../api/mutations'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import config from '../../config'
import {
  PersonalAccessTokenScope,
  personalAccessTokenScopes,
} from '../../models/patModels'
import SearchField from '../misc/SearchField'
import ScopeChip from './ScopeChip'
import {getDefaultExpirationDate} from './utils'

type PATConfig = {
  auth?: {
    pat_max_lifetime?: number | null
  }
}

/**
 * The create PAT form.
 */
export default function CreateTokenSection({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: (rawToken: string) => void
}) {
  const createMutation = useCreatePersonalAccessToken()
  const {showSnackbar} = useSnackbar()
  const patMaxLifetimeDays = Math.floor(
    (config as typeof config & PATConfig).auth?.pat_max_lifetime ?? NaN,
  )
  const hasPatMaxLifetime = Number.isFinite(patMaxLifetimeDays)
  const allowNoExpiration =
    (config as typeof config & PATConfig).auth?.pat_max_lifetime === null ||
    !hasPatMaxLifetime
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [expiresAt, setExpiresAt] = useState<Date | null>(
    getDefaultExpirationDate(hasPatMaxLifetime ? patMaxLifetimeDays : undefined),
  )
  const [noExpiration, setNoExpiration] = useState(false)
  const [scopes, setScopes] = useState<string[]>([])
  const [scopeSearch, setScopeSearch] = useState('')
  const filteredScopes = useMemo(() => {
    const query = scopeSearch.trim().toLowerCase()
    if (!query) {
      return personalAccessTokenScopes
    }

    return personalAccessTokenScopes.filter((scope) =>
      scope.value.toLowerCase().includes(query),
    )
  }, [scopeSearch])
  const patScopeGroups = useMemo(
    () =>
      Object.entries(
        filteredScopes.reduce<Record<string, PersonalAccessTokenScope[]>>(
          (groups, scope) => {
            groups[scope.resource] ??= []
            groups[scope.resource].push(scope)
            return groups
          },
          {},
        ),
      ).sort(([a], [b]) => a.localeCompare(b)),
    [filteredScopes],
  )
  const readOnlyPatScopes = useMemo(
    () =>
      personalAccessTokenScopes
        .filter((scope) => scope.action === 'read')
        .map((scope) => scope.value),
    [],
  )
  const minExpirationDate = useMemo(() => {
    const date = new Date()
    date.setDate(date.getDate() + 1)
    date.setHours(0, 0, 0, 0)
    return date
  }, [])
  const maxExpirationDate = useMemo(() => {
    if (!hasPatMaxLifetime) {
      return undefined
    }

    const date = new Date()
    date.setDate(date.getDate() + patMaxLifetimeDays)
    date.setHours(0, 0, 0, 0)
    return date
  }, [hasPatMaxLifetime, patMaxLifetimeDays])

  if (!open) {
    return null
  }

  const handleToggleScope = (scope: string) => {
    setScopes((current) =>
      current.includes(scope)
        ? current.filter((value) => value !== scope)
        : [...current, scope],
    )
  }

  const handleToggleScopeGroup = (groupScopes: string[]) => {
    setScopes((current) => {
      const allSelected = groupScopes.every((scope) => current.includes(scope))
      if (allSelected) {
        return current.filter((scope) => !groupScopes.includes(scope))
      }

      return [...new Set([...current, ...groupScopes])]
    })
  }

  const resetForm = () => {
    setName('')
    setDescription('')
    setScopes([])
    setScopeSearch('')
    setExpiresAt(
      getDefaultExpirationDate(hasPatMaxLifetime ? patMaxLifetimeDays : undefined),
    )
    setNoExpiration(false)
  }

  const handleSelectReadOnlyScopes = () => {
    setScopes([...readOnlyPatScopes])
  }

  const handleNoExpirationChange = (checked: boolean) => {
    setNoExpiration(checked)
    if (checked) {
      showSnackbar(
        'Setting no expiration is possible, but an expiration date is recommended for security.',
        {variant: 'warning'},
      )
    }
  }

  const handleSubmit = async () => {
    const trimmedName = name.trim()
    if (!trimmedName || (!noExpiration && !expiresAt)) {
      return
    }

    const msPerDay = 24 * 60 * 60 * 1000
    const expiresInDays = noExpiration
      ? null
      : Math.max(1, Math.ceil((expiresAt!.getTime() - Date.now()) / msPerDay))

    const result = await createMutation.mutateAsync({
      metadata: {
        name: trimmedName,
        description: description.trim() || undefined,
        scopes,
      },
      expires_in_days: expiresInDays,
    })

    resetForm()
    onCreated(result.raw_token)
    onClose()
  }

  const isDisabled =
    createMutation.isPending ||
    !name.trim() ||
    scopes.length === 0 ||
    (!noExpiration && !expiresAt)

  return (
    <Card variant='outlined'>
      <CardContent>
        <Stack spacing={3}>
          <Stack spacing={2}>
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                alignItems: 'start',
                gridTemplateColumns: {
                  xs: '1fr',
                  md: allowNoExpiration
                    ? 'minmax(0, 1fr) minmax(260px, 0.55fr) auto'
                    : 'minmax(0, 1fr) minmax(260px, 0.55fr)',
                },
              }}
            >
              <TextField
                label='Token name'
                value={name}
                onChange={(event) => setName(event.target.value)}
                fullWidth
                required
              />
              <DatePicker
                label='Expiration date'
                value={expiresAt}
                onChange={setExpiresAt}
                views={['year', 'month', 'day']}
                minDate={minExpirationDate}
                maxDate={maxExpirationDate}
                disabled={noExpiration}
                format='yyyy-MM-dd'
                slotProps={{textField: {fullWidth: true, required: true}}}
              />
              {allowNoExpiration ? (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: {xs: 'flex-start', md: 'flex-end'},
                    alignItems: 'center',
                    minHeight: 56,
                  }}
                >
                  <FormControlLabel
                    sx={{m: 0, whiteSpace: 'nowrap'}}
                    control={
                      <Checkbox
                        checked={noExpiration}
                        onChange={(event) =>
                          handleNoExpirationChange(event.target.checked)
                        }
                      />
                    }
                    label='No expiration'
                  />
                </Box>
              ) : null}
            </Box>
            <TextField
              label='Description'
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
            <Box>
              <Stack
                direction={{xs: 'column', md: 'row'}}
                spacing={1}
                justifyContent='space-between'
                alignItems={{xs: 'flex-start', md: 'center'}}
                sx={{mb: 1.5}}
              >
                <Box>
                  <Typography variant='subtitle1'>Scopes</Typography>
                  <Typography color='text.secondary' variant='body2'>
                    Select the backend scopes granted to this token.
                  </Typography>
                </Box>
                <Stack direction='row' spacing={1}>
                  <Button size='small' onClick={handleSelectReadOnlyScopes}>
                    Read only
                  </Button>
                  <Button size='small' onClick={() => setScopes([])}>
                    Unselect all
                  </Button>
                </Stack>
              </Stack>
              <SearchField
                placeholder='Search scopes'
                value={scopeSearch}
                onChange={(event) => setScopeSearch(event.target.value)}
                onClear={() => setScopeSearch('')}
                sx={{mb: 1.5}}
              />
              <Box
                sx={{
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1.5,
                  overflow: 'hidden',
                }}
              >
                {patScopeGroups.length === 0 ? (
                  <Box sx={{px: 1.5, py: 1.25}}>
                    <Typography color='text.secondary' variant='body2'>
                      No scopes match your search.
                    </Typography>
                  </Box>
                ) : (
                  patScopeGroups.map(([resource, resourceScopes], index) => {
                    const groupScopeValues = resourceScopes.map(
                      (scope) => scope.value,
                    )
                    const allSelected = groupScopeValues.every((scope) =>
                      scopes.includes(scope),
                    )
                    const someSelected =
                      !allSelected &&
                      groupScopeValues.some((scope) => scopes.includes(scope))

                    return (
                      <Box
                        key={resource}
                        sx={{
                          px: {xs: 1.25, sm: 1.5},
                          py: 0.75,
                          borderBottom:
                            index < patScopeGroups.length - 1 ? 1 : 0,
                          borderColor: 'divider',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                              xs: 'auto minmax(0, 1fr)',
                              md: 'auto minmax(220px, 280px) minmax(0, 1fr)',
                            },
                            alignItems: 'center',
                            gap: 0.75,
                          }}
                        >
                          <Checkbox
                            size='small'
                            checked={allSelected}
                            indeterminate={someSelected}
                            onChange={() =>
                              handleToggleScopeGroup(groupScopeValues)
                            }
                            sx={{p: 0.5}}
                          />
                          <Box
                            onClick={() =>
                              handleToggleScopeGroup(groupScopeValues)
                            }
                            sx={{
                              cursor: 'pointer',
                              minWidth: 0,
                              py: 0.25,
                            }}
                          >
                            <Typography
                              variant='subtitle2'
                              sx={{fontWeight: 600}}
                            >
                              {resource}
                            </Typography>
                          </Box>
                          <Box
                            onClick={() =>
                              handleToggleScopeGroup(groupScopeValues)
                            }
                            sx={{
                              display: {xs: 'none', md: 'block'},
                              cursor: 'pointer',
                              py: 0.25,
                            }}
                          />
                        </Box>
                        <Box sx={{pl: {xs: 2.75, sm: 3.75}}}>
                          {resourceScopes.map((scope) => (
                            <Box
                              key={scope.value}
                              sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                  xs: 'auto minmax(0, 1fr)',
                                  md: 'auto minmax(220px, 280px) minmax(0, 1fr)',
                                },
                                alignItems: 'start',
                                columnGap: 0.75,
                              }}
                            >
                              <Checkbox
                                size='small'
                                checked={scopes.includes(scope.value)}
                                onChange={() => handleToggleScope(scope.value)}
                                sx={{p: 0.5, mt: 0.125}}
                              />
                              <Box
                                onClick={() => handleToggleScope(scope.value)}
                                sx={{
                                  cursor: 'pointer',
                                  minWidth: 0,
                                  py: 0.25,
                                }}
                              >
                                <ScopeChip scope={scope.value} />
                              </Box>
                              <Box
                                onClick={() => handleToggleScope(scope.value)}
                                sx={{
                                  display: {xs: 'none', md: 'block'},
                                  cursor: 'pointer',
                                  minWidth: 0,
                                  py: 0.25,
                                }}
                              >
                                <Typography
                                  color='text.secondary'
                                  variant='body2'
                                  sx={{minWidth: 0}}
                                >
                                  {scope.description}
                                </Typography>
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    )
                  })
                )}
              </Box>
            </Box>
          </Stack>
          <Stack direction='row' spacing={1}>
            <Button
              onClick={() => {
                resetForm()
                onClose()
              }}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant='contained'
              onClick={() => void handleSubmit()}
              disabled={isDisabled}
            >
              {createMutation.isPending ? 'Creating...' : 'Create token'}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
