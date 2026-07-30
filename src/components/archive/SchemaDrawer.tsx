import {
  Alert,
  Box,
  Breadcrumbs,
  Chip,
  Collapse,
  Divider,
  Link,
  Stack,
  type SxProps,
  type Theme,
  Tooltip,
  Typography,
} from '@mui/material'
import {ReactNode, useState} from 'react'

import {
  Quantity,
  Section,
  SubSection,
  getQuantityDefinitionReference,
  plotlyFigureQuantityMDef,
  quantityMDef,
  subSectionMDef,
} from '../../utils/metainfo'
import {getSchemaNameAndVersion} from '../editor/utils'
import JsonViewer from '../fileviewer/JsonViewer'
import Markdown from '../markdown/Markdown'
import CopyToClipboard from '../misc/CopyToClipboard'
import {ExpandMoreIcon, NavigateNextIcon} from '../misc/icons'
import PageDrawer from '../page/PageDrawer'
import DisplayString from '../values/utils/DisplayString'

export type SchemaDefinition = Section | Quantity | SubSection

function isQuantityDef(def: SchemaDefinition): def is Quantity {
  if ('type' in def) return true
  const m = (def as {m_def?: string}).m_def
  return m === quantityMDef || m === plotlyFigureQuantityMDef
}

function isSubSectionDef(def: SchemaDefinition): def is SubSection {
  if ('sub_section' in def) return true
  return (def as {m_def?: string}).m_def === subSectionMDef
}

function isSectionDef(def: SchemaDefinition): def is Section {
  return !isQuantityDef(def) && !isSubSectionDef(def)
}

function rawField<T>(def: unknown, key: string): T | undefined {
  return (def as Record<string, unknown>)?.[key] as T | undefined
}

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

type RowProps = {
  label: string
  value: ReactNode
}

function SchemaRow({label, value}: RowProps) {
  return (
    <>
      <Stack direction='row' spacing={2} sx={{py: 1.5}}>
        <Typography
          sx={{
            minWidth: 120,
            color: 'text.primary',
            flexShrink: 0,
            fontSize: '0.875rem',
          }}
        >
          {label}
        </Typography>
        <Box sx={{flex: 1, minWidth: 0, wordBreak: 'break-word'}}>{value}</Box>
      </Stack>
      <Divider />
    </>
  )
}

function CollapsibleSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(true)
  return (
    <Box sx={{mb: 3.5}}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          mb: 1,
          '&:hover': {color: 'primary.main'},
        }}
        onClick={() => setOpen((v) => !v)}
      >
        <Typography
          variant='h6'
          sx={{
            flex: 1,
            fontSize: '0.9rem',
            textTransform: 'uppercase',
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'text.primary',
          }}
        >
          {title}
        </Typography>
        <ExpandMoreIcon
          sx={{
            fontSize: 18,
            color: 'text.primary',
            transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
            transition: 'transform 0.2s',
          }}
        />
      </Box>
      <Collapse in={open}>{children}</Collapse>
    </Box>
  )
}

function DescriptionBlock({text}: {text?: string}) {
  return (
    <Box
      sx={{
        maxHeight: 300,
        overflowY: 'auto',
        mb: 1,
      }}
    >
      {text?.trim() ? (
        <Markdown content={text.trim()} />
      ) : (
        <Typography
          variant='body2'
          sx={{color: 'text.primary', fontStyle: 'italic'}}
        >
          No description available.
        </Typography>
      )}
    </Box>
  )
}

function LinksBlock({links}: {links: string[]}) {
  return (
    <Stack spacing={0.5}>
      {links.map((link, i) => (
        <Link
          key={i}
          href={link}
          target='_blank'
          rel='noopener'
          variant='body2'
        >
          {link.includes('manual.nexusformat.org') ? 'nexus manual' : link}
        </Link>
      ))}
    </Stack>
  )
}

function AnnotationsBlock({
  annotations,
}: {
  annotations: Record<string, unknown>
}) {
  return (
    <Box
      sx={{
        backgroundColor: 'action.hover',
        borderRadius: 1,
        p: 1,
        fontSize: '0.75rem',
        overflow: 'auto',
        maxHeight: 200,
      }}
    >
      <JsonViewer value={annotations} />
    </Box>
  )
}

function PropertiesCompartment({def}: {def: unknown}) {
  const label = rawField<string>(def, 'label')
  const aliases = rawField<string[]>(def, 'aliases')
  const deprecated = rawField<string>(def, 'deprecated')
  const more = rawField<Record<string, unknown>>(def, 'more')

  if (!label && !aliases?.length && !deprecated && !more) return null

  return (
    <CollapsibleSection title='Properties'>
      <Box sx={{borderTop: 1, borderColor: 'divider'}}>
        {label && <SchemaRow label='label' value={label} />}
        {aliases && aliases.length > 0 && (
          <SchemaRow
            label='aliases'
            value={aliases.map((a) => `"${a}"`).join(', ')}
          />
        )}
        {deprecated && <SchemaRow label='deprecated' value={deprecated} />}
        {more &&
          Object.keys(more).map((k) => (
            <SchemaRow key={k} label={k} value={String(more[k])} />
          ))}
      </Box>
    </CollapsibleSection>
  )
}

type NavigableItemProps = {
  children: ReactNode
  onClick?: () => void
}

function NavigableItem({children, onClick}: NavigableItemProps) {
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        py: 1,
        borderBottom: 1,
        borderColor: 'divider',
        cursor: onClick ? 'pointer' : 'default',
        borderRadius: 0.5,
        '&:hover': onClick
          ? {backgroundColor: 'action.hover', px: 0.5}
          : undefined,
        transition: 'background-color 0.15s, padding 0.15s',
      }}
    >
      {children}
    </Box>
  )
}

/** Reusable compartments showing a section's quantities and subsections. */
function SectionCompartments({
  definition,
  onNavigate,
}: {
  definition: Section
  onNavigate?: (def: SchemaDefinition) => void
}) {
  const {base_sections, quantities, sub_sections} = definition

  return (
    <>
      {base_sections && base_sections.length > 0 && (
        <CollapsibleSection title='Base sections'>
          <Stack spacing={0} sx={{borderTop: 1, borderColor: 'divider'}}>
            {base_sections.map((s) => (
              <NavigableItem
                key={s.name}
                onClick={onNavigate ? () => onNavigate(s) : undefined}
              >
                <Box sx={{flex: 1, minWidth: 0}}>
                  <DisplayString
                    sx={{fontFamily: 'monospace', fontWeight: 500}}
                  >
                    {s.name}
                  </DisplayString>
                </Box>
              </NavigableItem>
            ))}
          </Stack>
        </CollapsibleSection>
      )}

      {quantities && quantities.length > 0 && (
        <CollapsibleSection title='Quantities'>
          <Stack spacing={0} sx={{borderTop: 1, borderColor: 'divider'}}>
            {quantities.map((q) => (
              <NavigableItem
                key={q.name}
                onClick={onNavigate ? () => onNavigate(q) : undefined}
              >
                <Box sx={{flex: 1, minWidth: 0}}>
                  <DisplayString
                    sx={{fontFamily: 'monospace', fontWeight: 500}}
                  >
                    {q.name}
                  </DisplayString>
                </Box>
                {q.unit && (
                  <Tooltip title='unit'>
                    <Chip label={q.unit} size='small' variant='outlined' />
                  </Tooltip>
                )}
              </NavigableItem>
            ))}
          </Stack>
        </CollapsibleSection>
      )}

      {sub_sections && sub_sections.length > 0 && (
        <CollapsibleSection title='Sub Sections'>
          <Stack spacing={0} sx={{borderTop: 1, borderColor: 'divider'}}>
            {sub_sections.map((ss) => (
              <NavigableItem
                key={ss.name}
                onClick={onNavigate ? () => onNavigate(ss) : undefined}
              >
                <Box sx={{flex: 1, minWidth: 0}}>
                  <DisplayString
                    sx={{fontFamily: 'monospace', fontWeight: 500}}
                  >
                    {ss.name}
                  </DisplayString>
                </Box>
                {ss.repeats && <Chip label='repeats' size='small' />}
              </NavigableItem>
            ))}
          </Stack>
        </CollapsibleSection>
      )}
    </>
  )
}

function QuantityContent({
  definition,
  onNavigate,
}: {
  definition: Quantity
  onNavigate?: (def: SchemaDefinition) => void
}) {
  const {name, m_def, type, shape, unit} = definition
  const definitionReference = getQuantityDefinitionReference(definition)
  const displayedMDef = definitionReference || m_def
  const description = rawField<string>(definition, 'description')
  const links = rawField<string[]>(definition, 'links')
  const dimensionality = rawField<string>(definition, 'dimensionality')
  const defaultVal = rawField<unknown>(definition, 'default')
  const derived = rawField<boolean>(definition, 'derived')
  const variable = rawField<boolean>(definition, 'variable')

  let typeDisplay: ReactNode = null
  if (type) {
    if (type.type_kind === 'python' || type.type_kind === 'numpy') {
      typeDisplay = (
        <Stack direction='row' spacing={0.5} alignItems='center'>
          <Chip
            label={String(type.type_data)}
            size='small'
            variant='outlined'
            sx={{fontFamily: 'monospace'}}
          />
          {type.type_kind !== 'python' && (
            <DisplayString color='text.primary'>
              ({type.type_kind})
            </DisplayString>
          )}
        </Stack>
      )
    } else if (type.type_kind === 'enum') {
      typeDisplay = (
        <Stack direction='row' flexWrap='wrap' gap={0.5}>
          {(type.type_data as string[]).map((v) => (
            <Chip
              key={v}
              label={v}
              size='small'
              variant='outlined'
              sx={{fontFamily: 'monospace'}}
            />
          ))}
        </Stack>
      )
    } else if (type.type_kind === 'reference') {
      const refSection = type.type_data as Section
      typeDisplay = (
        <Typography
          variant='body2'
          onClick={
            onNavigate && refSection ? () => onNavigate(refSection) : undefined
          }
          sx={
            onNavigate && refSection
              ? {
                  cursor: 'pointer',
                  color: 'primary.main',
                  '&:hover': {textDecoration: 'underline'},
                }
              : undefined
          }
        >
          reference → <b>{refSection?.name || ''}</b>
        </Typography>
      )
    } else {
      typeDisplay = (
        <Chip label={type.type_kind} size='small' variant='outlined' />
      )
    }
  }

  return (
    <Stack spacing={0}>
      {links?.length && (
        <Box sx={{mb: 2}}>
          <LinksBlock links={links} />
        </Box>
      )}

      <CollapsibleSection title='Schema'>
        <DescriptionBlock text={description} />
        <Box sx={{borderTop: 1, borderColor: 'divider'}}>
          <SchemaRow
            label='name'
            value={
              <DisplayString sx={{fontWeight: 600, fontFamily: 'monospace'}}>
                {name}
              </DisplayString>
            }
          />
          {m_def && (
            <SchemaRow
              label='m_def'
              value={
                <Stack direction='row' alignItems='center' spacing={0.5}>
                  <DisplayString
                    ellipsis='left'
                    sx={{
                      fontFamily: 'monospace',
                      fontSize: '0.75rem',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    {displayedMDef}
                  </DisplayString>
                  <CopyToClipboard value={displayedMDef} />
                </Stack>
              }
            />
          )}
          {typeDisplay && <SchemaRow label='type' value={typeDisplay} />}
          <SchemaRow
            label='shape'
            value={
              <DisplayString sx={{fontFamily: 'monospace'}}>
                [{shape?.join(', ') ?? ''}]
              </DisplayString>
            }
          />
          {unit && <SchemaRow label='unit' value={unit} />}
          {dimensionality && (
            <SchemaRow label='dimensionality' value={dimensionality} />
          )}
          {defaultVal !== undefined && (
            <SchemaRow label='default' value={String(defaultVal)} />
          )}
          {derived && <SchemaRow label='derived' value='true' />}
          {variable && <SchemaRow label='variable' value='true' />}
        </Box>
      </CollapsibleSection>

      <PropertiesCompartment def={definition} />

      {definition.m_annotations && (
        <CollapsibleSection title='Annotations'>
          <AnnotationsBlock
            annotations={
              definition.m_annotations as unknown as Record<string, unknown>
            }
          />
        </CollapsibleSection>
      )}
    </Stack>
  )
}

function SubSectionContent({
  definition,
  onNavigate,
}: {
  definition: SubSection
  onNavigate?: (def: SchemaDefinition) => void
}) {
  const {name, repeats, sub_section} = definition
  const sectionDef =
    typeof sub_section === 'object' ? (sub_section as Section) : null
  const description =
    rawField<string>(definition, 'description') ||
    (sectionDef ? rawField<string>(sectionDef, 'description') : undefined)
  const links =
    rawField<string[]>(definition, 'links') ||
    (sectionDef ? rawField<string[]>(sectionDef, 'links') : undefined)

  return (
    <Stack spacing={0}>
      {links?.length && (
        <Box sx={{mb: 2}}>
          <LinksBlock links={links} />
        </Box>
      )}

      <CollapsibleSection title='Schema'>
        <DescriptionBlock text={description} />
        <Box sx={{borderTop: 1, borderColor: 'divider'}}>
          <SchemaRow
            label='name'
            value={
              <DisplayString sx={{fontWeight: 600, fontFamily: 'monospace'}}>
                {name}
              </DisplayString>
            }
          />
          <SchemaRow label='repeats' value={repeats ? 'Yes' : 'No'} />
          {sectionDef && (
            <SchemaRow
              label='section type'
              value={
                <DisplayString
                  onClick={
                    onNavigate ? () => onNavigate(sectionDef) : undefined
                  }
                  sx={{
                    fontFamily: 'monospace',
                    ...(onNavigate && {
                      cursor: 'pointer',
                      color: 'primary.main',
                      '&:hover': {textDecoration: 'underline'},
                    }),
                  }}
                >
                  {sectionDef.name}
                </DisplayString>
              }
            />
          )}
        </Box>
      </CollapsibleSection>

      {sectionDef && (
        <SectionCompartments definition={sectionDef} onNavigate={onNavigate} />
      )}

      <PropertiesCompartment def={definition} />

      {definition.m_annotations && (
        <CollapsibleSection title='Annotations'>
          <AnnotationsBlock
            annotations={
              definition.m_annotations as unknown as Record<string, unknown>
            }
          />
        </CollapsibleSection>
      )}
    </Stack>
  )
}

function SectionContent({
  definition,
  onNavigate,
}: {
  definition: Section
  onNavigate?: (def: SchemaDefinition) => void
}) {
  const {name} = definition
  const externalMDef = definition.external_definition_reference
  const displayedMDef =
    externalMDef || getSchemaNameAndVersion(definition.m_def).name
  const copiedMDef = externalMDef || definition.m_def
  const description =
    rawField<string>(definition, 'description') ||
    rawField<string>(definition.m_raw, 'description')
  const links = rawField<string[]>(definition, 'links')

  return (
    <Stack spacing={0}>
      {links?.length && (
        <Box sx={{mb: 2}}>
          <LinksBlock links={links} />
        </Box>
      )}

      <CollapsibleSection title='Schema'>
        <DescriptionBlock text={description} />
        <Box sx={{borderTop: 1, borderColor: 'divider'}}>
          <SchemaRow
            label='name'
            value={
              <DisplayString sx={{fontWeight: 600, fontFamily: 'monospace'}}>
                {name}
              </DisplayString>
            }
          />
          {definition.m_def && (
            <SchemaRow
              label='m_def'
              value={
                <Stack direction='row' alignItems='center' spacing={0.5}>
                  <DisplayString
                    ellipsis='left'
                    sx={{
                      fontFamily: 'monospace',
                      fontSize: '0.75rem',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    {displayedMDef}
                  </DisplayString>
                  <CopyToClipboard value={copiedMDef} />
                </Stack>
              }
            />
          )}
        </Box>
      </CollapsibleSection>

      <SectionCompartments definition={definition} onNavigate={onNavigate} />

      <PropertiesCompartment def={definition} />

      {definition.m_annotations && (
        <CollapsibleSection title='Annotations'>
          <AnnotationsBlock
            annotations={
              definition.m_annotations as unknown as Record<string, unknown>
            }
          />
        </CollapsibleSection>
      )}
    </Stack>
  )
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
  const isQuantity = definition && isQuantityDef(definition)
  const isSubSection = definition && isSubSectionDef(definition)
  const isSection = definition && isSectionDef(definition)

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

  const sectionDefinition = isSection ? (definition as Section) : null
  const showMDefMismatch =
    !!sectionDefinition?.m_def_requested &&
    sectionDefinition.m_def_requested !== sectionDefinition.m_def

  return (
    <PageDrawer open={open} onClose={onClose} title={title} sx={sx}>
      {showMDefMismatch && sectionDefinition && (
        <Alert severity='warning' sx={{mb: 2}}>
          <Typography variant='body2' sx={{mb: 0.5}}>
            The schema used by this section was not found. Either the browser
            cache is outdated, or the data uses an older version of the schema.
            The latest version cached in the browser is used as a fallback to
            display the data.
          </Typography>
          <Box sx={{fontFamily: 'monospace', fontSize: '0.75rem'}}>
            <b>requested:</b>&nbsp;{sectionDefinition.m_def_requested}
            <br />
            <b>received:</b>&nbsp;{sectionDefinition.m_def}
          </Box>
        </Alert>
      )}
      {isQuantity && (
        <QuantityContent
          definition={definition as Quantity}
          onNavigate={onNavigate}
        />
      )}
      {isSubSection && (
        <SubSectionContent
          definition={definition as SubSection}
          onNavigate={onNavigate}
        />
      )}
      {isSection && (
        <SectionContent
          definition={definition as Section}
          onNavigate={onNavigate}
        />
      )}
    </PageDrawer>
  )
}
