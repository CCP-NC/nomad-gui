import {
  Box,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import {useState} from 'react'

import {
  AddCircleIcon,
  CodeIcon,
  ContentCopyIcon,
  GoToIcon,
  TableRowsIcon,
} from '../misc/icons'
import JsonViewer from './JsonViewer'

// ─── types ───────────────────────────────────────────────────────────────────

export type JsonPrimitive = string | number | boolean | null

export type JsonValue = JsonPrimitive | JsonObject | JsonArray

export type JsonObject = {[key: string]: JsonValue}
export type JsonArray = JsonValue[]

type ValueKind =
  | 'scalar'
  | 'boolean'
  | 'null'
  | 'tag-list'
  | 'table'
  | 'object'
  | 'mixed-array'
  | 'empty-array'

type ExpandableKind = Extract<
  ValueKind,
  'object' | 'table' | 'tag-list' | 'mixed-array'
>
type ScalarKind = Extract<
  ValueKind,
  'scalar' | 'boolean' | 'null' | 'empty-array'
>

const EXPANDABLE_KINDS = new Set<ValueKind>([
  'object',
  'table',
  'tag-list',
  'mixed-array',
])

function isExpandable(kind: ValueKind): kind is ExpandableKind {
  return EXPANDABLE_KINDS.has(kind)
}

// ─── classifiers ────────────────────────────────────────────────────────────

function classifyValue(value: JsonValue): ValueKind {
  if (value === null || value === undefined) return 'null'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return 'scalar'
  if (typeof value === 'string') return 'scalar'
  if (Array.isArray(value)) {
    if (value.length === 0) return 'empty-array'
    if (
      value.every(
        (v) => typeof v === 'object' && v !== null && !Array.isArray(v),
      )
    )
      return 'table'
    if (value.every((v) => typeof v !== 'object')) return 'tag-list'
    return 'mixed-array'
  }
  if (typeof value === 'object') return 'object'
  return 'scalar'
}

function previewValue(value: JsonValue, kind: ValueKind): string {
  if (kind === 'scalar' || kind === 'boolean') return String(value)
  if (kind === 'null') return '—'
  if (kind === 'empty-array') return '0 fields'
  if (kind === 'tag-list') {
    const arr = value as JsonPrimitive[]
    return `${arr.length} field${arr.length !== 1 ? 's' : ''}`
  }
  if (kind === 'table') {
    const arr = value as JsonArray
    return `${arr.length} record${arr.length !== 1 ? 's' : ''}`
  }
  if (kind === 'object') {
    const keys = Object.keys(value as JsonObject)
    return `${keys.length} field${keys.length !== 1 ? 's' : ''}`
  }
  if (kind === 'mixed-array') {
    const arr = value as JsonArray
    return `${arr.length} field${arr.length !== 1 ? 's' : ''}`
  }
  return ''
}

function labelFromKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
}

// ─── copy button ─────────────────────────────────────────────────────────────

interface CopyButtonProps {
  value: JsonValue
}

function CopyButton({value}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    const text =
      typeof value === 'object' && value !== null
        ? JSON.stringify(value, null, 2)
        : String(value)
    navigator.clipboard.writeText(text).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Tooltip title={copied ? 'Copied' : 'Copy'} placement='top'>
      <IconButton
        size='small'
        onClick={handleCopy}
        sx={{opacity: 0.4, '&:hover': {opacity: 1}, p: '2px'}}
      >
        {copied ? (
          <AddCircleIcon sx={{fontSize: 13, color: 'success.main'}} />
        ) : (
          <ContentCopyIcon sx={{fontSize: 13}} />
        )}
      </IconButton>
    </Tooltip>
  )
}

// ─── tag list ────────────────────────────────────────────────────────────────

interface TagListProps {
  values: JsonPrimitive[]
}

function TagList({values}: TagListProps) {
  return (
    <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5}}>
      {values.map((v, i) => (
        <Chip
          key={i}
          label={String(v)}
          size='small'
          variant='outlined'
          sx={{
            fontFamily: 'monospace',
            fontSize: 12,
            height: 20,
            borderRadius: '4px',
          }}
        />
      ))}
    </Box>
  )
}

// ─── mini table ──────────────────────────────────────────────────────────────

const MAX_TABLE_ROWS = 4

interface MiniTableProps {
  rows: JsonObject[]
}

function renderMiniTableCellValue(value: JsonValue): string {
  if (value === undefined || value === null) return '—'
  const kind = classifyValue(value)
  if (kind === 'scalar' || kind === 'boolean') return String(value)
  if (kind === 'object' || kind === 'table' || kind === 'mixed-array') {
    return JSON.stringify(value)
  }
  if (kind === 'tag-list') {
    return (value as JsonPrimitive[]).map((v) => String(v)).join(', ')
  }
  return previewValue(value, kind)
}

function MiniTable({rows}: MiniTableProps) {
  const [expanded, setExpanded] = useState(false)
  const columns = Array.from(new Set(rows.flatMap(Object.keys)))
  const visible = expanded ? rows : rows.slice(0, MAX_TABLE_ROWS)
  const hidden = rows.length - MAX_TABLE_ROWS

  return (
    <Box>
      <Table size='small' sx={{'& td, & th': {borderColor: 'divider'}}}>
        <TableHead>
          <TableRow>
            {columns.map((col) => (
              <TableCell
                key={col}
                sx={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: 'text.secondary',
                  py: 0.75,
                  textTransform: 'none',
                  letterSpacing: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                {labelFromKey(col)}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {visible.map((row, i) => (
            <TableRow key={i} sx={{'&:last-child td': {borderBottom: 0}}}>
              {columns.map((col) => (
                <TableCell
                  key={col}
                  sx={{
                    fontSize: 13,
                    py: 0.75,
                    color: 'text.secondary',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {renderMiniTableCellValue(row[col])}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!expanded && hidden > 0 && (
        <Typography
          variant='caption'
          onClick={() => setExpanded(true)}
          sx={{
            display: 'block',
            px: 2,
            py: 1,
            color: 'text.disabled',
            cursor: 'pointer',
            '&:hover': {color: 'text.secondary'},
          }}
        >
          + {hidden} more row{hidden !== 1 ? 's' : ''}
        </Typography>
      )}
    </Box>
  )
}

// ─── expandable row ──────────────────────────────────────────────────────────

interface ExpandableRowProps {
  label: string
  value: JsonValue
  kind: ExpandableKind
}

function ExpandableRow({label, value, kind}: ExpandableRowProps) {
  const [open, setOpen] = useState(false)

  return (
    <Box>
      <Box
        onClick={() => setOpen((o) => !o)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          py: 1,
          cursor: 'pointer',
          '&:hover': {bgcolor: 'action.hover'},
          userSelect: 'none',
        }}
      >
        <Typography
          variant='body2'
          sx={{color: 'text.secondary', minWidth: 160, flexShrink: 0}}
        >
          {label}
        </Typography>
        <GoToIcon
          sx={{
            fontSize: 16,
            color: 'text.disabled',
            transition: 'transform 0.15s',
            transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
            flexShrink: 0,
          }}
        />
        {!open && (
          <Typography
            variant='body2'
            sx={{
              color: 'text.disabled',
              flex: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {previewValue(value, kind)}
          </Typography>
        )}
        {open && kind !== 'table' && (
          <Box sx={{ml: 'auto'}}>
            <CopyButton value={value} />
          </Box>
        )}
      </Box>

      <Collapse in={open} unmountOnExit>
        <Box
          sx={{
            bgcolor: 'action.hover',
            borderTop: '0.5px solid',
            borderColor: 'divider',
          }}
        >
          {kind === 'table' && <MiniTable rows={value as JsonObject[]} />}
          {kind === 'object' && <FieldList data={value as JsonObject} />}
          {kind === 'mixed-array' && (
            <Box sx={{px: 2, py: 1.5}}>
              {(value as JsonArray).map((item, i) => (
                <Box key={i} sx={{mb: 1}}>
                  {typeof item === 'object' &&
                  item !== null &&
                  !Array.isArray(item) ? (
                    <FieldList data={item as JsonObject} />
                  ) : (
                    <Typography
                      variant='body2'
                      sx={{
                        color: 'text.secondary',
                        fontFamily: 'monospace',
                        fontSize: 13,
                      }}
                    >
                      {Array.isArray(item)
                        ? JSON.stringify(item)
                        : String(item)}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          )}
          {kind === 'tag-list' && (
            <Box sx={{px: 2, py: 1.5}}>
              <TagList values={value as JsonPrimitive[]} />
            </Box>
          )}
        </Box>
      </Collapse>
    </Box>
  )
}

// ─── scalar row ──────────────────────────────────────────────────────────────

interface ScalarRowProps {
  label: string
  value: JsonValue
  kind: ScalarKind
}

function ScalarRow({label, value, kind}: ScalarRowProps) {
  const display =
    kind === 'null'
      ? '—'
      : kind === 'empty-array'
        ? '0 fields'
        : kind === 'boolean'
          ? value
            ? 'true'
            : 'false'
          : String(value)

  const isMono =
    typeof value === 'string' &&
    (value.length > 24 || /^[a-z0-9_\-./#@]+$/i.test(value))

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 1.5,
        px: 2,
        py: 1,
        '&:hover .copy-btn': {opacity: 1},
      }}
    >
      <Typography
        variant='body2'
        sx={{
          color: 'text.secondary',
          minWidth: 160,
          flexShrink: 0,
          lineHeight: 1.6,
        }}
      >
        {label}
      </Typography>
      <Typography
        variant='body2'
        sx={{
          flex: 1,
          color: kind === 'null' ? 'text.disabled' : 'text.primary',
          fontFamily: isMono ? 'monospace' : 'inherit',
          fontSize: isMono ? 13 : undefined,
          lineHeight: 1.6,
          wordBreak: 'break-word',
        }}
      >
        {display}
      </Typography>
      <Box className='copy-btn' sx={{opacity: 0, transition: 'opacity 0.1s'}}>
        {kind !== 'null' && <CopyButton value={value} />}
      </Box>
    </Box>
  )
}

// ─── field list ──────────────────────────────────────────────────────────────

interface FieldListProps {
  data: JsonObject
}

function FieldList({data}: FieldListProps) {
  const entries = Object.entries(data)

  return (
    <Box>
      {entries.map(([key, value], i) => {
        const kind = classifyValue(value)
        const label = labelFromKey(key)
        const isLast = i === entries.length - 1

        return (
          <Box key={key}>
            {isExpandable(kind) ? (
              <ExpandableRow label={label} value={value} kind={kind} />
            ) : (
              <ScalarRow
                label={label}
                value={value}
                kind={kind as ScalarKind}
              />
            )}
            {!isLast && <Divider />}
          </Box>
        )
      })}
    </Box>
  )
}

// ─── summary ──────────────────────────────────────────────────────────────────

function summarize(data: JsonObject): string {
  const entries = Object.entries(data)
  const scalars = entries.filter(
    ([, v]) => typeof v !== 'object' || v === null,
  ).length
  const sections = entries.length - scalars
  const parts: string[] = []
  if (scalars > 0) parts.push(`${scalars} field${scalars !== 1 ? 's' : ''}`)
  if (sections > 0)
    parts.push(`${sections} section${sections !== 1 ? 's' : ''}`)
  return parts.join(', ')
}

// ─── main component ──────────────────────────────────────────────────────────

export interface JsonDataViewerProps {
  data: JsonObject
  title?: string
}

export default function JsonDataViewer({
  data,
  title = 'Data',
}: JsonDataViewerProps) {
  const [showRaw, setShowRaw] = useState(false)

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return (
      <Paper variant='outlined' sx={{borderRadius: 2, p: 2}}>
        <Typography variant='caption' color='text.disabled'>
          No data
        </Typography>
      </Paper>
    )
  }

  return (
    <Paper variant='outlined' sx={{borderRadius: 2, overflow: 'hidden'}}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1.25,
          borderBottom: '0.5px solid',
          borderColor: 'divider',
        }}
      >
        <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
          <Typography variant='body2' sx={{fontWeight: 500}}>
            {title}
          </Typography>
          <Typography variant='caption' color='text.disabled'>
            {summarize(data)}
          </Typography>
        </Box>
        <Box sx={{display: 'flex', gap: 0.5}}>
          <Tooltip title={showRaw ? 'Field view' : 'Raw JSON'}>
            <IconButton
              size='small'
              onClick={() => setShowRaw((s) => !s)}
              sx={{color: showRaw ? 'primary.main' : 'text.secondary'}}
            >
              {showRaw ? (
                <TableRowsIcon sx={{fontSize: 16}} />
              ) : (
                <CodeIcon sx={{fontSize: 16}} />
              )}
            </IconButton>
          </Tooltip>
          <CopyButton value={data} />
        </Box>
      </Box>

      {showRaw ? (
        <Box
          sx={{
            p: 2,
            bgcolor: 'action.hover',
            overflow: 'auto',
            maxHeight: 400,
            borderTop: '0.5px solid',
            borderColor: 'divider',
          }}
        >
          <JsonViewer value={data} />
        </Box>
      ) : (
        <FieldList data={data} />
      )}
    </Paper>
  )
}
