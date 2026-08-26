import {createFileRoute} from '@tanstack/react-router'

import SchemaBrowserPage from '../../pages/schemas/SchemaBrowserPage'

export type SchemasSearch = {
  source?: string
}

export const Route = createFileRoute('/schemas/$')({
  component: SchemasSplatPage,
  validateSearch: (search: Record<string, unknown>): SchemasSearch => ({
    source: typeof search.source === 'string' ? search.source : undefined,
  }),
})

function SchemasSplatPage() {
  const {_splat} = Route.useParams()
  const {source} = Route.useSearch()
  return <SchemaBrowserPage path={_splat} source={source || 'all'} />
}
