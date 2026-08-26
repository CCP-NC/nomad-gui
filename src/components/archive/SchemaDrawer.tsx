import {
  Breadcrumbs,
  Link,
  type SxProps,
  type Theme,
  Typography,
} from '@mui/material'

import {NavigateNextIcon} from '../misc/icons'
import PageDrawer from '../page/PageDrawer'
import type {SchemaDefinition} from '../../utils/schemaDefinition'
import {
  isQuantityDef,
  isSectionDef,
  isSubSectionDef,
} from '../../utils/schemaDefinition'
import SchemaDefinitionView from './SchemaDefinitionView'

export type {SchemaDefinition}

type SchemaDrawerProps = {
  definition: SchemaDefinition | null
  open: boolean
  onClose: () => void
  onNavigate: (def: SchemaDefinition) => void
  history: SchemaDefinition[]
  historyIndex: number
  onGoToIndex: (index: number) => void
  sx?: SxProps<Theme>
}

export default function SchemaDrawer({
  definition,
  open,
  onClose,
  onNavigate,
  history,
  historyIndex,
  onGoToIndex,
  sx,
}: SchemaDrawerProps) {
  const trail = history.slice(0, historyIndex + 1)
  const title = (
    <Breadcrumbs
      separator={
        <NavigateNextIcon sx={{fontSize: 14, color: 'text.disabled'}} />
      }
      maxItems={5}
      sx={{
        '& .MuiBreadcrumbs-li': {
          display: 'flex',
          alignItems: 'center',
          color: 'text.primary',
        },
      }}
    >
      {trail.map((def, i) =>
        i === historyIndex ? (
          <Typography key={i} component='span' variant='h5' fontWeight={700}>
            {def.name}
          </Typography>
        ) : (
          <Link
            key={i}
            component='button'
            underline='hover'
            onClick={() => onGoToIndex(i)}
            sx={{
              fontSize: '0.875rem',
              color: 'primary.main',
              lineHeight: 'inherit',
            }}
          >
            {def.name}
          </Link>
        ),
      )}
    </Breadcrumbs>
  )

  return (
    <PageDrawer open={open} onClose={onClose} title={title} sx={sx}>
      {definition &&
        (isQuantityDef(definition) ||
          isSubSectionDef(definition) ||
          isSectionDef(definition)) && (
          <SchemaDefinitionView
            definition={definition}
            onNavigate={onNavigate}
            density='compact'
          />
        )}
    </PageDrawer>
  )
}
