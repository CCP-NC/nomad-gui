import {createFileRoute} from '@tanstack/react-router'

import SchemaBrowserPage from '../../pages/schemas/SchemaBrowserPage'

export type SchemasSearch = {
  source?: string
}

export const Route = createFileRoute('/schemas/')({
  component: SchemasIndexPage,
  validateSearch: (search: Record<string, unknown>): SchemasSearch => ({
    source: typeof search.source === 'string' ? search.source : undefined,
  }),
})

function SchemasIndexPage() {
  const {source} = Route.useSearch()
  return <SchemaBrowserPage source={source || 'all'} />
}
