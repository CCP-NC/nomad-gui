import {Box, CircularProgress} from '@mui/material'
import {ReactNode, useEffect, useState} from 'react'

import {
  type EntrySchema,
  type EntrySchemaCategoryFilter,
  EntrySchemaOwnerFilter,
} from '../../hooks/useEntrySchemas'
import ListView from '../list/ListView'
import FilterChipGroup, {FilterChip} from '../misc/FilterChipGroup'
import SearchField from '../misc/SearchField'
import {PageActions} from '../page/PageActions'
import {PinnedSchemaProps} from '../schemas/PinnedSchema'
import {useUserStorageEnabled} from '../userStorage/useUserStorage'
import EntrySchemaListItem from './EntrySchemaListItem'
import {SchemaDrawerProvider, useSchemaDrawer} from './SchemaDrawerContext'

const OWNER_FILTERS: {value: EntrySchemaOwnerFilter; label: string}[] = [
  {value: 'upload', label: 'This project'},
  {value: 'user', label: 'Owned'},
  {value: 'visible', label: 'All'},
]

const PAGE_SIZE = 20

export type EntrySchemaCategoryOption = {
  id: string
  label: string
}

export type EntrySchemaListProps = {
  schemas: Array<EntrySchema>
  pinnedSchemas?: PinnedSchemaProps[]
  togglePinnedSchema?: (schema: PinnedSchemaProps) => void
  onSelect?: (schema: EntrySchema) => void
  selectedSchemaId?: string
  isBuiltIn?: boolean
  ownerFilter?: EntrySchemaOwnerFilter
  onOwnerFilterChange?: (value: EntrySchemaOwnerFilter) => void
  categoryFilter?: EntrySchemaCategoryFilter
  onCategoryFilterChange?: (value: EntrySchemaCategoryFilter) => void
  categoryOptions?: EntrySchemaCategoryOption[]
  searchQuery?: string
  onSearchQueryChange?: (value: string) => void
  isLoading?: boolean
  /** Rendered at the top of the sticky header, above the search row. Anything
   *  that should stay pinned together with the search row belongs here: a
   *  separate sticky element would leave an unpainted band between the two. */
  header?: ReactNode
  /** Rendered between the sticky header and the list. Scrolls with the list. */
  notice?: ReactNode
}

function EntrySchemaListContent({
  schemas,
  pinnedSchemas,
  togglePinnedSchema,
  onSelect,
  isBuiltIn,
  ownerFilter = 'user',
  onOwnerFilterChange,
  categoryFilter = 'all',
  onCategoryFilterChange,
  categoryOptions = [],
  searchQuery = '',
  onSearchQueryChange,
  isLoading,
  header,
  notice,
}: EntrySchemaListProps) {
  const schemaDrawer = useSchemaDrawer()
  const storageEnabled = useUserStorageEnabled()
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [searchQuery, ownerFilter, categoryFilter, isBuiltIn])

  return (
    <>
      <Box
        sx={{
          position: 'sticky',
          top: -20,
          zIndex: 2,
          bgcolor: 'background.paper',
          // Bleed over the horizontal padding of the scroll container so that
          // the list does not peek out beside the header while scrolling.
          mx: -3,
          px: 3,
          // Spacing towards the list is padding, not margin: a margin would
          // leave an unpainted band that the list scrolls through.
          pb: 1,
        }}
      >
        {header}
        <PageActions
          disableMargin
          xs={{
            fullWidth: (
              <Box sx={{display: 'flex', gap: 1, width: '100%'}}>
                <SearchField
                  value={searchQuery}
                  onChange={(event) =>
                    onSearchQueryChange?.(event.target.value)
                  }
                  onClear={() => onSearchQueryChange?.('')}
                  placeholder='Search schemas'
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: (theme) =>
                        theme.palette.background.paper,
                    },
                  }}
                />
              </Box>
            ),
            left: isBuiltIn ? (
              categoryOptions.length > 0 ? (
                <FilterChipGroup
                  value={categoryFilter}
                  onChange={(value) =>
                    onCategoryFilterChange?.(value as EntrySchemaCategoryFilter)
                  }
                >
                  <FilterChip value='all' label='All' />
                  {categoryOptions.map((option) => (
                    <FilterChip
                      key={option.id}
                      value={option.id}
                      label={option.label}
                    />
                  ))}
                </FilterChipGroup>
              ) : undefined
            ) : (
              <FilterChipGroup
                value={ownerFilter}
                onChange={(value) =>
                  onOwnerFilterChange?.(value as EntrySchemaOwnerFilter)
                }
              >
                {OWNER_FILTERS.map((option) => (
                  <FilterChip
                    key={option.value}
                    value={option.value}
                    label={option.label}
                  />
                ))}
              </FilterChipGroup>
            ),
          }}
        />
      </Box>
      {notice}
      {isLoading ? (
        <Box sx={{display: 'flex', justifyContent: 'center', p: 4}}>
          <CircularProgress />
        </Box>
      ) : (
        <ListView
          data={schemas.slice(0, visibleCount)}
          getKey={(schema) => schema.id}
          getGroup={
            isBuiltIn && categoryFilter === 'all'
              ? (schema) => schema.categoryLabel || 'Other'
              : undefined
          }
          hasMore={schemas.length > visibleCount}
          onLoadMore={() => setVisibleCount((count) => count + PAGE_SIZE)}
          placeholder={
            isBuiltIn
              ? 'No built-in schemas found.'
              : 'No custom schemas found.'
          }
          render={(schema) => (
            <EntrySchemaListItem
              schema={schema}
              showSource={!isBuiltIn}
              pinned={pinnedSchemas?.some((pinned) => pinned.id === schema.id)}
              pinDisabled={!storageEnabled}
              onPin={() =>
                togglePinnedSchema?.({id: schema.id, title: schema.name})
              }
              onPreview={() => schemaDrawer?.openSchemaDrawer(schema.section)}
              onSelect={() => onSelect?.(schema)}
            />
          )}
        />
      )}
    </>
  )
}

function EntrySchemaList(props: EntrySchemaListProps) {
  return (
    <SchemaDrawerProvider sx={{zIndex: (theme) => theme.zIndex.modal + 1}}>
      <EntrySchemaListContent {...props} />
    </SchemaDrawerProvider>
  )
}

export default EntrySchemaList
