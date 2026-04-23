import {
  Box,
  Button,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {useQuery, useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'
import {useEffect, useMemo, useState} from 'react'

import {
  PersonalAccessTokenSummaryFilter,
  getPersonalAccessTokensQuery,
} from '../../api/queries'
import useApi from '../../api/useApi'
import SearchField from '../../components/misc/SearchField'
import {TokenIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {ColumnDef, Pagination} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import CreateTokenSection from '../../components/tokens/CreateTokenSection'
import ScopeChip from '../../components/tokens/ScopeChip'
import StatusChip from '../../components/tokens/StatusChip'
import SummaryFilterChip from '../../components/tokens/SummaryFilterChip'
import TokenActionsButton from '../../components/tokens/TokenActionsButton'
import TokenSecretDialog from '../../components/tokens/TokenSecretDialog'
import {
  formatPersonalAccessTokenDay,
  formatPersonalAccessTokenLifetime,
  formatPersonalAccessTokenRelativeTime,
  formatPersonalAccessTokenTimestamp,
  getPersonalAccessTokenStatus,
} from '../../components/tokens/utils'
import Text from '../../components/values/primitives/Text'
import {PersonalAccessToken} from '../../models/patModels'
import {Route} from '../../routes/settings/tokens'

export default function TokensSubpage() {
  const theme = useTheme()
  const isXs = useMediaQuery(theme.breakpoints.down('sm'))
  const api = useApi()
  const navigate = useNavigate()
  const search = Route.useSearch()
  const hasActiveSearch = Boolean(search.search?.trim())
  const {data} = useSuspenseQuery(getPersonalAccessTokensQuery(api, search))
  const {data: activeTokensData} = useQuery({
    ...getPersonalAccessTokensQuery(api, {
      ...search,
      page: 1,
      summaryFilter: 'active',
    }),
    enabled: !hasActiveSearch,
  })
  const {data: expiringSoonTokensData} = useQuery({
    ...getPersonalAccessTokensQuery(api, {
      ...search,
      page: 1,
      summaryFilter: 'expiringSoon',
    }),
    enabled: !hasActiveSearch,
  })
  const {data: revokedTokensData} = useQuery({
    ...getPersonalAccessTokensQuery(api, {
      ...search,
      page: 1,
      summaryFilter: 'revoked',
    }),
    enabled: !hasActiveSearch,
  })
  const {data: expiredTokensData} = useQuery({
    ...getPersonalAccessTokensQuery(api, {
      ...search,
      page: 1,
      summaryFilter: 'expired',
    }),
    enabled: !hasActiveSearch,
  })
  const [showCreateSection, setShowCreateSection] = useState(false)
  const [tokenDialogTitle, setTokenDialogTitle] = useState('')
  const [tokenDialogRawToken, setTokenDialogRawToken] = useState<string | null>(
    null,
  )
  const [nameSearchInput, setNameSearchInput] = useState(search.search ?? '')
  const summaryFilter = search.summaryFilter ?? 'active'
  const summary = useMemo(
    () =>
      hasActiveSearch
        ? {
            active:
              summaryFilter === 'active' ? data.pagination.total : undefined,
            revoked:
              summaryFilter === 'revoked' ? data.pagination.total : undefined,
            expired:
              summaryFilter === 'expired' ? data.pagination.total : undefined,
            expiringSoon:
              summaryFilter === 'expiringSoon'
                ? data.pagination.total
                : undefined,
          }
        : {
            active: activeTokensData?.pagination.total,
            revoked: revokedTokensData?.pagination.total,
            expired: expiredTokensData?.pagination.total,
            expiringSoon: expiringSoonTokensData?.pagination.total,
          },
    [
      data.pagination.total,
      activeTokensData?.pagination.total,
      revokedTokensData?.pagination.total,
      expiredTokensData?.pagination.total,
      expiringSoonTokensData?.pagination.total,
      hasActiveSearch,
      summaryFilter,
    ],
  )
  const totalTokens = useMemo(
    () =>
      hasActiveSearch
        ? summaryFilter === 'all'
          ? data.pagination.total
          : undefined
        : (summary.active ?? 0) +
          (summary.revoked ?? 0) +
          (summary.expired ?? 0),
    [
      data.pagination.total,
      hasActiveSearch,
      summaryFilter,
      summary.active,
      summary.revoked,
      summary.expired,
    ],
  )

  useEffect(() => {
    setNameSearchInput(search.search ?? '')
  }, [search.search])

  useEffect(() => {
    const normalizedSearch = nameSearchInput.trim()
    const currentSearch = search.search ?? ''
    if (normalizedSearch === currentSearch) {
      return
    }

    const timeout = window.setTimeout(() => {
      navigate({
        to: '.',
        search: (prev) => ({
          ...prev,
          page: 1,
          search: normalizedSearch,
        }),
        replace: true,
      })
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [nameSearchInput, navigate, search.search])
  const tablePagination = useMemo(
    () =>
      ({
        ...data.pagination,
        order_by: search.order_by,
        order: search.order,
        page: search.page ?? data.pagination.page ?? 1,
        page_size: search.page_size ?? data.pagination.page_size ?? 20,
      }) as Pagination,
    [
      data.pagination,
      search.order_by,
      search.order,
      search.page,
      search.page_size,
    ],
  )
  const columns = useMemo<ColumnDef<PersonalAccessToken>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        Cell: ({row}) => {
          const token = row.original
          const label = token.description
            ? `${token.name} - ${token.description}`
            : token.name
          return (
            <Tooltip title={label}>
              <Typography
                variant='body2'
                sx={{
                  display: 'block',
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                <Box component='span'>{token.name}</Box>
                {token.description ? (
                  <Box component='span' sx={{color: 'text.secondary'}}>
                    {' - '}
                    {token.description}
                  </Box>
                ) : null}
              </Typography>
            </Tooltip>
          )
        },
        enableSorting: false,
        grow: 0.85,
      },
      {
        id: 'status',
        accessorFn: (token) => getPersonalAccessTokenStatus(token),
        header: 'Status',
        Cell: ({row}) => <StatusChip token={row.original} />,
        enableSorting: false,
        size: 132,
      },
      {
        id: 'scopes',
        accessorFn: (token) =>
          token.scopes.length ? token.scopes.join(', ') : 'None',
        header: 'Scopes',
        Cell: ({row}) =>
          row.original.scopes.length ? (
            <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5}}>
              {row.original.scopes.map((scope, index) => (
                <Typography key={scope} component='span' variant='body2'>
                  <ScopeChip scope={scope} />
                  {index < row.original.scopes.length - 1 ? ', ' : ''}
                </Typography>
              ))}
            </Box>
          ) : (
            <Text value='None' />
          ),
        enableSorting: false,
        grow: 2.2,
      },
      {
        accessorKey: 'last_used_at',
        header: 'Usage',
        Cell: ({row}) =>
          row.original.last_used_at ? (
            <Stack spacing={0.25}>
              <Typography variant='body2'>
                {formatPersonalAccessTokenRelativeTime(
                  row.original.last_used_at,
                )}
              </Typography>
              <Typography color='text.secondary' variant='caption'>
                {formatPersonalAccessTokenTimestamp(row.original.last_used_at)}
              </Typography>
            </Stack>
          ) : (
            <Typography variant='body2'>Never</Typography>
          ),
        enableSorting: false,
        grow: 0.55,
      },
      {
        accessorKey: 'expired_at',
        header: 'Lifetime',
        Cell: ({row}) => (
          <Stack
            direction='row'
            spacing={1}
            alignItems='flex-start'
            justifyContent='space-between'
            sx={{width: '100%'}}
          >
            <Stack spacing={0.25}>
              <Typography variant='body2'>
                {formatPersonalAccessTokenLifetime(row.original.expired_at)}
              </Typography>
              {row.original.expired_at ? (
                <Typography color='text.secondary' variant='caption'>
                  {formatPersonalAccessTokenDay(row.original.expired_at)}
                </Typography>
              ) : null}
            </Stack>
            <TokenActionsButton
              token={row.original}
              onTokenReady={(rawToken) => {
                setTokenDialogTitle('Personal access token rotated')
                setTokenDialogRawToken(rawToken)
              }}
            />
          </Stack>
        ),
        enableSorting: false,
        grow: 0.75,
      },
    ],
    [],
  )

  const handleSummaryFilterChange = (
    targetFilter: PersonalAccessTokenSummaryFilter,
  ) => {
    navigate({
      to: '.',
      search: (prev) => ({
        ...prev,
        page: 1,
        summaryFilter: targetFilter,
      }),
    })
  }

  const renderSummaryFilterChips = () => (
    // <Stack
    //   direction='row'
    //   spacing={1}
    //   alignItems='center'
    //   flexWrap='wrap'
    //   useFlexGap
    //   sx={{rowGap: 1}}
    // >
    <>
      <SummaryFilterChip
        label='All'
        value={totalTokens}
        selected={summaryFilter === 'all'}
        onClick={() => handleSummaryFilterChange('all')}
      />
      <SummaryFilterChip
        label='Active'
        value={summary.active}
        selected={summaryFilter === 'active'}
        onClick={() => handleSummaryFilterChange('active')}
      />
      <SummaryFilterChip
        label='Expiring'
        value={summary.expiringSoon}
        selected={summaryFilter === 'expiringSoon'}
        onClick={() => handleSummaryFilterChange('expiringSoon')}
      />
      <SummaryFilterChip
        label='Revoked'
        value={summary.revoked}
        selected={summaryFilter === 'revoked'}
        onClick={() => handleSummaryFilterChange('revoked')}
      />
      <SummaryFilterChip
        label='Expired'
        value={summary.expired}
        selected={summaryFilter === 'expired'}
        onClick={() => handleSummaryFilterChange('expired')}
      />
    </>
  )

  return (
    <>
      <PageActions
        icon={<TokenIcon color='primary' />}
        title='Personal Access Tokens'
        primaryActions={
          <Button
            variant='contained'
            onClick={() => setShowCreateSection((current) => !current)}
          >
            {showCreateSection ? 'Close form' : 'Create new token'}
          </Button>
        }
      />
      <Stack spacing={2}>
        <CreateTokenSection
          open={showCreateSection}
          onClose={() => setShowCreateSection(false)}
          onCreated={(rawToken) => {
            setTokenDialogTitle('Personal access token created')
            setTokenDialogRawToken(rawToken)
          }}
        />
        <Typography color='text.secondary' variant='body2'>
          Personal access tokens let scripts and external tools access NOMAD on
          your behalf. This page currently lists existing tokens.
        </Typography>
        <Stack spacing={1}>
          <RoutingTable
            paginationType='page'
            pagePaginationMode='mrt'
            columns={columns}
            data={data.data}
            entityLabel='token'
            noDataMessage='No personal access tokens found.'
            getRowId={(token) => token.id}
            pagination={tablePagination}
            stackedToolbarContent={isXs}
            toolbarCustomActions={() =>
              isXs ? (
                <Stack spacing={1} sx={{width: '100%'}}>
                  <SearchField
                    placeholder='Search token name'
                    value={nameSearchInput}
                    onChange={(event) => setNameSearchInput(event.target.value)}
                    onClear={() => setNameSearchInput('')}
                  />
                  <Stack
                    direction='row'
                    spacing={1}
                    useFlexGap
                    sx={{flexWrap: 'wrap'}}
                  >
                    {renderSummaryFilterChips()}
                  </Stack>
                </Stack>
              ) : (
                <Stack
                  direction='row'
                  spacing={1}
                  sx={{
                    width: '100%',
                    alignItems: 'center',
                  }}
                >
                  <Box sx={{flex: 1, minWidth: 0}}>
                    <SearchField
                      placeholder='Search token name'
                      value={nameSearchInput}
                      onChange={(event) =>
                        setNameSearchInput(event.target.value)
                      }
                      onClear={() => setNameSearchInput('')}
                    />
                  </Box>
                  {renderSummaryFilterChips()}
                </Stack>
              )
            }
          />
        </Stack>
      </Stack>
      <TokenSecretDialog
        title={tokenDialogTitle}
        rawToken={tokenDialogRawToken ?? ''}
        open={!!tokenDialogRawToken}
        onClose={() => {
          setTokenDialogRawToken(null)
          setTokenDialogTitle('')
        }}
      />
    </>
  )
}
