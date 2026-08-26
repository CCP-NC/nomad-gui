import {Box, Typography} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useCallback, useMemo} from 'react'

import SchemaDefinitionView from '../../components/archive/SchemaDefinitionView'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import type {SchemaDefinition} from '../../utils/schemaDefinition'
import {
  SCHEMAS_BASE_PATH,
  getHrefForDefinition,
  resolveDefinitionPath,
} from '../../utils/schemaBrowser'
import {globalMetainfo} from '../../utils/metainfo'
import SchemaBrowserSearch from './SchemaBrowserSearch'
import {SchemaTree} from './SchemaTree'

export type SchemaBrowserPageProps = {
  /** Splat path under /schemas, e.g. `runschema/Method`. */
  path?: string
  source?: string
}

export default function SchemaBrowserPage({
  path,
  source = 'all',
}: SchemaBrowserPageProps) {
  const navigate = useNavigate()

  const resolved = useMemo(
    () => resolveDefinitionPath(path, globalMetainfo),
    [path],
  )

  const handleSourceChange = useCallback(
    (nextSource: string) => {
      const search =
        nextSource && nextSource !== 'all'
          ? {source: nextSource}
          : ({} as {source?: string})
      if (path) {
        void navigate({
          to: `${SCHEMAS_BASE_PATH}/${path}`,
          search,
        })
      } else {
        void navigate({to: SCHEMAS_BASE_PATH, search})
      }
    },
    [navigate, path],
  )

  const handleNavigate = useCallback(
    (def: SchemaDefinition) => {
      const href = getHrefForDefinition(
        def,
        resolved?.path || path,
        source,
        globalMetainfo,
      )
      if (href) {
        void navigate({to: href})
      }
    },
    [navigate, path, resolved?.path, source],
  )

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='Schema browser' />}
        subtitle='Browse NOMAD schema packages, sections, subsections, and quantities.'
      />
      <PageContent>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'flex-start',
            flexDirection: {xs: 'column', md: 'row'},
            alignItems: 'stretch',
            minHeight: {md: 480},
          }}
        >
          <SchemaTree path={path} source={source} />
          <Box sx={{flexGrow: 1, minWidth: 0}}>
            <Box sx={{mb: 3}}>
              <SchemaBrowserSearch
                source={source}
                onSourceChange={handleSourceChange}
              />
            </Box>

            {resolved ? (
              <SchemaDefinitionView
                definition={resolved.definition}
                onNavigate={handleNavigate}
                density='comfortable'
                showFallbackWarning={false}
              />
            ) : path && path.split('/').filter(Boolean).length >= 2 ? (
              <Typography color='text.secondary'>
                No schema definition found for this path.
              </Typography>
            ) : (
              <Typography color='text.secondary'>
                Select a package or section from the tree, or search above.
              </Typography>
            )}
          </Box>
        </Box>
      </PageContent>
    </Page>
  )
}
