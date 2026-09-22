import {Box, IconButton, Tooltip, Typography} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useCallback, useMemo} from 'react'

import SchemaDefinitionView from '../../components/archive/SchemaDefinitionView'
import {ArrowBackIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {globalMetainfo} from '../../utils/metainfo'
import {
  SCHEMAS_BASE_PATH,
  getHrefForDefinition,
  getPackagePrefixes,
  getParentSchemaPath,
  resolveDefinitionPath,
} from '../../utils/schemaBrowser'
import type {SchemaDefinition} from '../../utils/schemaDefinition'
import SchemaBrowserSearch from './SchemaBrowserSearch'
import SchemaPackagePanel from './SchemaPackagePanel'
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

  // A single-segment path selects a package-prefix tree node (`runschema`,
  // `nomad`, …), which groups several real backend packages and has no
  // definition of its own to resolve.
  const packagePrefix = useMemo(() => {
    if (resolved || !path) return null
    const segments = path.split('/').filter(Boolean)
    if (segments.length !== 1) return null
    const prefix = decodeURIComponent(segments[0])
    return getPackagePrefixes(globalMetainfo).includes(prefix) ? prefix : null
  }, [path, resolved])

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

  // Only a parent that is itself a definition is worth going back to; the
  // package root above a top-level section has nothing to show.
  const parentPath = useMemo(() => {
    const parent = getParentSchemaPath(resolved?.path || path)
    if (!parent) return null
    return resolveDefinitionPath(parent, globalMetainfo) ? parent : null
  }, [path, resolved?.path])

  const handleBack = useCallback(() => {
    if (!parentPath) return
    const search =
      source && source !== 'all' ? {source} : ({} as {source?: string})
    void navigate({to: `${SCHEMAS_BASE_PATH}/${parentPath}`, search})
  }, [navigate, parentPath, source])

  const resolveHref = useCallback(
    (def: SchemaDefinition) =>
      getHrefForDefinition(def, resolved?.path || path, source, globalMetainfo),
    [path, resolved?.path, source],
  )

  const handleNavigate = useCallback(
    (def: SchemaDefinition) => {
      const href = resolveHref(def)
      if (href) {
        void navigate({to: href})
      }
    },
    [navigate, resolveHref],
  )

  return (
    // `fullHeight` bounds the panes so they scroll on their own; `pt` replaces
    // the top padding that layout skips.
    <Page fullHeight sx={{pt: 2}}>
      <PageHeader
        title={<PageHeaderValueTitle value='Schema browser' />}
        subtitle='Browse NOMAD schema packages, sections, subsections, and quantities.'
      />
      <PageContent
        sx={{
          height: 'auto',
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          pb: 2,
        }}
      >
        <Box sx={{mt: 1, mb: 2, flexShrink: 0}}>
          <SchemaBrowserSearch
            source={source}
            onSourceChange={handleSourceChange}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-start',
            flexDirection: {xs: 'column', md: 'row'},
            alignItems: 'stretch',
            flex: 1,
            minHeight: 0,
            border: 1,
            borderColor: 'divider',
          }}
        >
          {/* Remount on a source change: the roots and every loaded subtree
              are rebuilt, so expansion state has to start over too. */}
          <SchemaTree key={source} path={path} source={source} />
          <Box
            sx={{
              flexGrow: 1,
              minWidth: 0,
              minHeight: 0,
              overflowY: 'auto',
              bgcolor: resolved || packagePrefix ? 'background.paper' : undefined,
              p: 3,
            }}
          >
            {(resolved || packagePrefix) && (
              <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 2}}>
                {parentPath && (
                  <Tooltip title='Go to parent definition'>
                    <IconButton
                      onClick={handleBack}
                      aria-label='Go to parent definition'
                      tabIndex={0}
                    >
                      <ArrowBackIcon />
                    </IconButton>
                  </Tooltip>
                )}
                <Typography
                  variant='h3'
                  sx={{minWidth: 0, wordBreak: 'break-word'}}
                >
                  {resolved ? resolved.definition.name : packagePrefix}
                </Typography>
              </Box>
            )}
            {resolved ? (
              <SchemaDefinitionView
                definition={resolved.definition}
                onNavigate={handleNavigate}
                resolveHref={resolveHref}
                density='comfortable'
                showFallbackWarning={false}
              />
            ) : packagePrefix ? (
              <SchemaPackagePanel prefix={packagePrefix} source={source} />
            ) : path ? (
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
