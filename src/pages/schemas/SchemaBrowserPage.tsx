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
  type SchemaGroup,
  getHrefForDefinition,
  getParentSchemaPath,
  isPluginRoot,
  resolveDefinitionPath,
  resolveSchemaGroup,
} from '../../utils/schemaBrowser'
import type {SchemaDefinition} from '../../utils/schemaDefinition'
import SchemaBrowserSearch from './SchemaBrowserSearch'
import SchemaGroupPanel from './SchemaGroupPanel'
import SchemaPluginPanel from './SchemaPluginPanel'
import {SchemaTree} from './SchemaTree'
import {NOMAD_ROOT, nomadPanelProps} from './nomadPluginPackage'

export type SchemaBrowserPageProps = {
  /** Splat path under /schemas, e.g. `runschema/runschema.method/Method`. */
  path?: string
  source?: string
}

function getSchemaGroupName(group: SchemaGroup) {
  return group.kind === 'package' ? group.packageName : group.pluginName
}

function SchemaGroupContent({group}: {group: SchemaGroup}) {
  if (group.kind === 'plugin') {
    if (group.pluginName === NOMAD_ROOT) {
      return <SchemaPluginPanel {...nomadPanelProps} />
    }
    if (isPluginRoot(group.pluginName, globalMetainfo)) {
      return <SchemaPluginPanel pluginName={group.pluginName} />
    }
  }
  return <SchemaGroupPanel group={group} />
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

  const group = useMemo(
    () => (resolved ? null : resolveSchemaGroup(path, globalMetainfo)),
    [path, resolved],
  )

  const title = resolved
    ? resolved.definition.name
    : group && getSchemaGroupName(group)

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
  // package above a top-level section has nothing to show.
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
              bgcolor: resolved || group ? 'background.paper' : undefined,
              p: 3,
            }}
          >
            {title && (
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
                  {title}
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
            ) : group ? (
              <SchemaGroupContent group={group} />
            ) : path ? (
              <Typography color='text.secondary'>
                No schema definition found for this path.
              </Typography>
            ) : (
              <Typography color='text.secondary'>
                Select a plugin, package, or section from the tree, or search
                above.
              </Typography>
            )}
          </Box>
        </Box>
      </PageContent>
    </Page>
  )
}
