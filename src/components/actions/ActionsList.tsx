import {Box} from '@mui/material'
import {useMemo, useState} from 'react'

import {type ActionSchema} from '../../hooks/useActions'
import ListView from '../list/ListView'
import SearchField from '../misc/SearchField'
import {PageActions} from '../page/PageActions'
import {useUserStorageEnabled} from '../userStorage/useUserStorage'
import ActionsListItem from './ActionsListItem'

export type ActionsListProps = {
  schemas: Array<ActionSchema>
  pinnedActionIds?: string[]
  togglePinnedAction?: (id: string) => void
  onSelect?: (schema: ActionSchema) => void
}

function ActionsList({
  schemas,
  pinnedActionIds,
  togglePinnedAction,
  onSelect,
}: ActionsListProps) {
  const storageEnabled = useUserStorageEnabled()
  const [searchQuery, setSearchQuery] = useState('')

  const orderedSchemas = useMemo(() => {
    if (!pinnedActionIds?.length) return schemas
    const pinnedOrder = new Map(pinnedActionIds.map((id, index) => [id, index]))
    return [...schemas].sort((left, right) => {
      const leftPinnedIndex = pinnedOrder.get(left.action_id)
      const rightPinnedIndex = pinnedOrder.get(right.action_id)
      const leftPinned = leftPinnedIndex !== undefined
      const rightPinned = rightPinnedIndex !== undefined
      if (leftPinned && rightPinned) {
        return leftPinnedIndex - rightPinnedIndex
      }
      if (leftPinned) return -1
      if (rightPinned) return 1
      return 0
    })
  }, [schemas, pinnedActionIds])

  const visibleSchemas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return orderedSchemas
    return orderedSchemas.filter((schema) =>
      [
        schema.name,
        schema.description,
        schema.plugin_package,
        schema.task_queue,
        schema.action_id,
      ].some((field) => field?.toLowerCase().includes(query)),
    )
  }, [orderedSchemas, searchQuery])

  return (
    <>
      <PageActions
        disableMargin
        xs={{
          fullWidth: (
            <Box sx={{display: 'flex', gap: 1, width: '100%'}}>
              <SearchField
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onClear={() => setSearchQuery('')}
                placeholder='Search actions'
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: (theme) => theme.palette.background.paper,
                  },
                }}
              />
            </Box>
          ),
        }}
      />

      <ListView
        data={visibleSchemas}
        getKey={(schema) => schema.action_id}
        sx={{mt: 2}}
        placeholder='No actions found.'
        render={(schema) => (
          <ActionsListItem
            schema={schema}
            pinned={pinnedActionIds?.includes(schema.action_id)}
            pinDisabled={!storageEnabled}
            onPin={() => togglePinnedAction?.(schema.action_id)}
            onSelect={() => onSelect?.(schema)}
          />
        )}
      />
    </>
  )
}

export default ActionsList
