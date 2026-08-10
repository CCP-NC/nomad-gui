import {EntryResponse} from '../../models/graphResponseModels'
import {RowLink} from '../table/useRowNavigation'

/**
 * Search result identifiers are supplied by the API and become a single
 * dynamic route segment. Normalize and encode them before handing them to the
 * router so punctuation in a malformed or unusual identifier cannot change
 * the route shape.
 */
export function normalizeSearchResultEntryId(
  entryId: EntryResponse['entry_id'] | null,
): string | undefined {
  if (typeof entryId !== 'string') return undefined

  const normalized = entryId.trim()
  return normalized.length > 0 ? normalized : undefined
}

export function getSearchResultRowLink(
  entryId: EntryResponse['entry_id'] | null,
): RowLink | undefined {
  const normalized = normalizeSearchResultEntryId(entryId)
  if (!normalized) return undefined

  return {to: encodeURIComponent(normalized)}
}
