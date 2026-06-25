import {createFileRoute} from '@tanstack/react-router'

import {
  PersonalAccessTokensSearch,
  getPersonalAccessTokensOptions,
} from '../../api/queries'
import {defaultPagination} from '../../components/routing/usePagination'
import TokensSubpage from '../../pages/settings/TokensSubpage'
import {RouterContext} from '../__root'

const personalAccessTokenSummaryFilters = [
  'active',
  'expiringSoon',
  'revoked',
  'expired',
] as const

const personalAccessTokensSearchDefaults: PersonalAccessTokensSearch = {
  order_by: 'created_at',
  order: 'desc',
  page: defaultPagination.page,
  page_size: 15,
  search: '',
  summaryFilter: 'active',
}

export const Route = createFileRoute('/settings/tokens')({
  component: TokensSubpage,
  validateSearch: (search) => {
    return {
      ...personalAccessTokensSearchDefaults,
      ...search,
    } as PersonalAccessTokensSearch
  },
  loaderDeps: ({search}) => search as PersonalAccessTokensSearch,
  loader: async ({context, deps}) => {
    const routerContext = context as RouterContext
    const hasActiveSearch = Boolean(deps.search?.trim())
    return Promise.all([
      routerContext.queryClient.ensureQueryData(
        getPersonalAccessTokensOptions(routerContext.api, deps),
      ),
      ...(!hasActiveSearch
        ? personalAccessTokenSummaryFilters.map((summaryFilter) =>
            routerContext.queryClient.ensureQueryData(
              getPersonalAccessTokensOptions(routerContext.api, {
                ...deps,
                page: 1,
                summaryFilter,
              }),
            ),
          )
        : []),
    ])
  },
})
