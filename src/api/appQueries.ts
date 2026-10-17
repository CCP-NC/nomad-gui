import {queryOptions} from '@tanstack/react-query'
import {isEmpty} from 'lodash-es'

import type {AppApiModel, AppHookModel, AppModel} from '../hooks/useApp'
import type {MetadataRequired} from '../models/graphRequestModels'
import type {IncludedEntries} from '../models/graphResponseModels'
import type {Api, RequestBody} from './ApiContext'
import {queryKeys} from './queryKeys'

const longStaleTime = 30 * 24 * 60 * 60 * 1000 // Month

async function appResponseSelectFn(data: unknown): Promise<AppHookModel> {
  const [{defaultFilterData}, {Filter}] = await Promise.all([
    import('../components/search/FilterRegistry'),
    import('../legacy/components/search/Filter'),
  ])

  return {
    app: (data as AppApiModel).app,
    searchQuantities: {
      ...Object.entries((data as AppApiModel).search_quantities).reduce(
        (acc, [key, def]) => {
          acc[key] = new Filter(undefined, def, undefined)
          return acc
        },
        {} as AppHookModel['searchQuantities'],
      ),
      ...defaultFilterData,
    },
  }
}

export function getAppsOptions(api: Api) {
  return queryOptions({
    queryKey: queryKeys.apps,
    staleTime: longStaleTime,
    queryFn: () => api.get('apps/entry-points'),
    select: (data: unknown) =>
      Object.fromEntries(
        (data as {data: AppModel[]}).data.map((app) => [app.id, app]),
      ),
  })
}

export function getAppOptions(api: Api, appPath?: string) {
  return queryOptions({
    queryKey: queryKeys.app(appPath),
    staleTime: longStaleTime,
    queryFn: async () =>
      appResponseSelectFn(
        await api.get<AppApiModel>(`apps/entry-points/${appPath}`),
      ),
  })
}

/**
 * Options for an app that is not registered as a backend entry point, but defined
 * inline by the client (e.g. within a layout item). The configuration is sent to
 * the API which validates it, fills in the defaults and resolves the search quantities
 * that are available in it.
 *
 * @param api - The API instance to use.
 * @param app - The inline app configuration.
 * @param queryKey - Optional cache key override. Defaults to a key derived from the
 *   configuration itself.
 */
export function getValidatedAppOptions(
  api: Api,
  app: object,
  queryKey: readonly unknown[] = queryKeys.validatedApp(app),
) {
  return queryOptions({
    queryKey,
    staleTime: longStaleTime,
    queryFn: async () => {
      // `required` controls the GUI's search projection and is not part of the
      // backend App configuration model.
      const {required, ...backendApp} = app as {
        required?: MetadataRequired
        [key: string]: unknown
      }
      const selected = await appResponseSelectFn(
        await api.post('apps/validate', backendApp as RequestBody),
      )
      return {
        ...selected,
        app: {
          ...selected.app,
          // 'required' is a GUI-only extension that the API strips out during
          // validation: restore whatever the caller asked for.
          required: selected.app.required || required,
        },
      }
    },
  })
}

/**
 * Options for the app that lists the entries of one or more projects.
 *
 * @param api - The API instance to use.
 * @param projectIds - The projects whose entries are shown.
 * @param includedEntries - Entries included from other projects. Entries matching
 *   the included query (and created before the optional timestamp) are shown in
 *   addition to the project entries.
 */
export function getDefaultAppOptions(
  api: Api,
  projectIds: string[],
  includedEntries?: IncludedEntries,
) {
  const projectQuery = {upload_id: projectIds}
  const includedQuery = includedEntries?.query
  let filtersLocked: Record<string, unknown> = projectQuery
  if (!isEmpty(includedQuery)) {
    filtersLocked = {
      or: [
        projectQuery,
        includedEntries?.timestamp
          ? {
              and: [
                includedQuery,
                {entry_create_time: {lte: includedEntries.timestamp}},
              ],
            }
          : includedQuery,
      ],
    }
  }

  const defaultApp = {
    label: 'Project Entries',
    path: 'entries',
    category: 'All',
    pagination: {
      order_by: 'entry_create_time',
      order: 'desc',
      page_size: 20,
    },
    columns: [
      {
        search_quantity: 'entry_name',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'entry_type',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'mainfile',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'entry_create_time',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'process_status',
        selected: true,
        align: 'left',
      },
      {
        search_quantity: 'entry_id',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'authors',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'upload_name',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'comment',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'references',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'datasets',
        selected: false,
        align: 'left',
      },
      {
        search_quantity: 'published',
        selected: false,
        align: 'left',
      },
    ],
    filters_locked: filtersLocked,
    required: {
      include: [
        'entry_id',
        'entry_name',
        'entry_type',
        'mainfile',
        'entry_create_time',
        'process_status',
        'authors',
        'upload_id',
        'upload_name',
        'comment',
        'references',
        'datasets',
        'published',
        'with_embargo',
        'main_author.*',
        'writers.*',
        'writer_groups',
        'viewers.*',
        'viewer_groups',
      ],
    },
  }

  return getValidatedAppOptions(
    api,
    defaultApp,
    queryKeys.defaultApp(projectIds, filtersLocked),
  )
}
