import {
  Box,
  CircularProgress,
  IconButton,
  Typography,
  useTheme,
} from '@mui/material'
import {useCallback, useEffect, useMemo, useState} from 'react'
import * as prod from 'react/jsx-runtime'
import rehypePrism from 'rehype-prism-plus'
import rehypeRaw from 'rehype-raw'
import rehypeReact from 'rehype-react'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import {Plugin, unified} from 'unified'

import {ignoreSsrWarning} from '../../utils/utils'
import Markdown from '../markdown/Markdown'
import {components} from '../markdown/components'
import {ExpandMoreIcon, GoToIcon} from '../misc/icons'
import useFileContents from './useFileContents'

const production = {Fragment: prod.Fragment, jsx: prod.jsx, jsxs: prod.jsxs}

function JupyterMarkdown({content}: {content: string}) {
  const element = useMemo(() => {
    return unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype, {allowDangerousHtml: true})
      .use(rehypeRaw)
      .use(rehypePrism as unknown as Plugin<[]>)
      .use(rehypeReact, {...production, components})
      .processSync(content).result as JSX.Element
  }, [content])

  return (
    <Box
      sx={{
        [`& > :first-child ${ignoreSsrWarning}`]: {
          marginTop: 0,
        },
        '& > :last-child': {
          marginBottom: 0,
        },
        '& img': {
          maxWidth: '100%',
        },
      }}
    >
      {element}
    </Box>
  )
}

interface NotebookOutput {
  output_type: 'stream' | 'execute_result' | 'display_data' | 'error'
  name?: string
  text?: string | string[]
  data?: Record<string, unknown>
  execution_count?: number | null
  ename?: string
  evalue?: string
  traceback?: string[]
}

interface NotebookCell {
  cell_type: 'code' | 'markdown' | 'raw'
  source: string | string[]
  metadata: Record<string, unknown>
  attachments?: Record<string, Record<string, string | string[]>>
  execution_count?: number | null
  outputs?: NotebookOutput[]
}

interface NotebookContent {
  cells: NotebookCell[]
  metadata: {
    language_info?: {name?: string}
    [key: string]: unknown
  }
  nbformat: number
  nbformat_minor: number
}

interface JupyterFileViewerProps {
  file: string
}

function joinSource(source: string | string[]): string {
  return Array.isArray(source) ? source.join('') : source
}

function dataToText(value: unknown): string {
  if (Array.isArray(value)) return value.join('')
  if (typeof value === 'string') return value
  return JSON.stringify(value, null, 2)
}

// eslint-disable-next-line no-control-regex
const ANSI_REGEX = /\x1b\[[0-9;]*m/g

function stripAnsi(text: string): string {
  return text.replace(ANSI_REGEX, '')
}

function getHeadingLevel(source: string): number {
  const match = source.match(/^(#{1,6})\s/)
  return match ? match[1].length : 0
}

function getInitialCollapsedState(cells: NotebookCell[]): Set<number> {
  const collapsed = new Set<number>()

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i]
    if (
      cell.cell_type !== 'markdown' ||
      !cell.metadata['jp-MarkdownHeadingCollapsed']
    ) {
      continue
    }
    const source = joinSource(cell.source)
    const level = getHeadingLevel(source)
    if (level === 0) continue

    collapsed.add(i)
  }

  return collapsed
}

function getSectionSize(cells: NotebookCell[], headingIdx: number): number {
  const headingSource = joinSource(cells[headingIdx].source)
  const level = getHeadingLevel(headingSource)
  if (level === 0) return 0

  let count = 0
  for (let j = headingIdx + 1; j < cells.length; j++) {
    if (cells[j].cell_type === 'markdown') {
      const nextLevel = getHeadingLevel(joinSource(cells[j].source))
      if (nextLevel > 0 && nextLevel <= level) break
    }
    count++
  }
  return count
}

function getCellDepths(cells: NotebookCell[]): number[] {
  const depths: number[] = []
  let currentDepth = 0
  for (const cell of cells) {
    if (cell.cell_type === 'markdown') {
      const level = getHeadingLevel(joinSource(cell.source))
      if (level > 0) {
        currentDepth = level - 1
        depths.push(currentDepth)
        continue
      }
    }
    depths.push(currentDepth)
  }
  return depths
}

function getHiddenCells(
  cells: NotebookCell[],
  collapsedHeadings: Set<number>,
): Set<number> {
  const hidden = new Set<number>()

  for (const headingIdx of collapsedHeadings) {
    const headingSource = joinSource(cells[headingIdx].source)
    const level = getHeadingLevel(headingSource)
    if (level === 0) continue

    for (let j = headingIdx + 1; j < cells.length; j++) {
      if (cells[j].cell_type === 'markdown') {
        const nextLevel = getHeadingLevel(joinSource(cells[j].source))
        if (nextLevel > 0 && nextLevel <= level) break
      }
      hidden.add(j)
    }
  }

  return hidden
}

function resolveAttachments(
  source: string,
  attachments?: Record<string, Record<string, string | string[]>>,
): string {
  if (!attachments) return source
  return source.replace(/attachment:([^\s)]+)/g, (_match, filename: string) => {
    const attachment = attachments[filename]
    if (!attachment) return _match
    const [mime, data] = Object.entries(attachment)[0]
    const base64 = Array.isArray(data) ? data.join('') : data
    return `data:${mime};base64,${base64}`
  })
}

function HtmlOutput({html}: {html: string}) {
  const theme = useTheme()
  return (
    <Box
      dangerouslySetInnerHTML={{__html: html}}
      sx={{
        overflow: 'auto',
        maxHeight: OUTPUT_MAX_HEIGHT,
        '& table': {
          borderCollapse: 'collapse',
          width: '100%',
          my: 1,
        },
        '& th, & td': {
          padding: '6px 12px',
          borderBottom: `1px solid ${theme.palette.divider}`,
          fontSize: 13,
          textAlign: 'left',
        },
        '& thead th': {
          fontWeight: 600,
          bgcolor: theme.palette.mode === 'dark' ? 'grey.800' : 'grey.100',
        },
      }}
    />
  )
}

// Matches GitHub/Jupyter "scrolled output": tall text outputs scroll within a
// capped area instead of stretching the whole notebook.
const OUTPUT_MAX_HEIGHT = '28em'

const OUTPUT_PRE_SX = {
  m: 0,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  fontFamily: 'monospace',
  fontSize: 13,
  lineHeight: 1.5,
  maxHeight: OUTPUT_MAX_HEIGHT,
  overflowY: 'auto',
} as const

function CellOutput({output}: {output: NotebookOutput}) {
  if (output.output_type === 'stream') {
    const text = joinSource(output.text || '')
    return (
      <Box
        component='pre'
        sx={{
          ...OUTPUT_PRE_SX,
          ...(output.name === 'stderr' && {color: 'error.main'}),
        }}
      >
        {text}
      </Box>
    )
  }

  if (
    output.output_type === 'execute_result' ||
    output.output_type === 'display_data'
  ) {
    const data = output.data || {}
    if (data['image/png']) {
      const src = `data:image/png;base64,${dataToText(data['image/png'])}`
      return <Box component='img' src={src} sx={{maxWidth: '100%'}} />
    }
    if (data['image/jpeg']) {
      const src = `data:image/jpeg;base64,${dataToText(data['image/jpeg'])}`
      return <Box component='img' src={src} sx={{maxWidth: '100%'}} />
    }
    if (data['image/svg+xml']) {
      return (
        <Box
          dangerouslySetInnerHTML={{__html: dataToText(data['image/svg+xml'])}}
          sx={{'& svg': {maxWidth: '100%', height: 'auto'}}}
        />
      )
    }
    if (data['text/html']) {
      return <HtmlOutput html={dataToText(data['text/html'])} />
    }
    if (data['application/json']) {
      return <Box component='pre' sx={OUTPUT_PRE_SX}>{dataToText(data['application/json'])}</Box>
    }
    if (data['text/plain']) {
      return <Box component='pre' sx={OUTPUT_PRE_SX}>{dataToText(data['text/plain'])}</Box>
    }
  }

  if (output.output_type === 'error') {
    const traceback = (output.traceback || []).map(stripAnsi).join('\n')
    return (
      <Box component='pre' sx={{...OUTPUT_PRE_SX, color: 'error.main'}}>
        {traceback || `${output.ename}: ${output.evalue}`}
      </Box>
    )
  }

  return null
}

const PROMPT_WIDTH = 70

function CellPrompt({label, kind}: {label: string; kind: 'in' | 'out'}) {
  const theme = useTheme()
  const dark = theme.palette.mode === 'dark'
  const color =
    kind === 'in'
      ? dark
        ? '#8c9eff'
        : '#303f9f'
      : dark
        ? '#ff8a65'
        : '#c2410c'
  return (
    <Box
      sx={{
        width: PROMPT_WIDTH,
        flexShrink: 0,
        pr: 1,
        pt: kind === 'in' ? '16px' : '4px',
        textAlign: 'right',
        fontFamily: 'monospace',
        fontSize: 13,
        lineHeight: 1.5,
        color,
        userSelect: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  )
}

function NotebookCellView({
  cell,
  language,
  depth,
  collapsible,
  collapsed,
  onToggleCollapse,
}: {
  cell: NotebookCell
  language: string
  depth: number
  collapsible: boolean
  collapsed: boolean
  onToggleCollapse?: () => void
}) {
  const source = joinSource(cell.source)

  if (cell.cell_type === 'markdown') {
    const resolved = resolveAttachments(source, cell.attachments)
    return (
      <Box
        sx={{
          pl: depth * 2,
          pr: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'flex-start',
        }}
      >
        {collapsible && (
          <IconButton
            size='small'
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'expand section' : 'collapse section'}
            sx={{mt: 0.5, mr: 0.5, flexShrink: 0}}
          >
            {collapsed ? (
              <GoToIcon fontSize='small' />
            ) : (
              <ExpandMoreIcon fontSize='small' />
            )}
          </IconButton>
        )}
        <Box sx={{minWidth: 0, flexGrow: 1}}>
          <JupyterMarkdown content={resolved} />
        </Box>
      </Box>
    )
  }

  if (cell.cell_type === 'code') {
    const codeMarkdown = `\`\`\`${language}\n${source}\n\`\`\``
    const inLabel =
      cell.execution_count != null ? `In [${cell.execution_count}]:` : 'In [ ]:'
    return (
      <Box sx={{ml: depth * 2, minWidth: 0}}>
        <Box sx={{display: 'flex', alignItems: 'flex-start', minWidth: 0}}>
          <CellPrompt label={inLabel} kind='in' />
          <Box
            sx={{
              flexGrow: 1,
              minWidth: 0,
              overflow: 'hidden',
              '& pre': {overflowX: 'auto'},
            }}
          >
            <Markdown content={codeMarkdown} />
          </Box>
        </Box>
        {cell.outputs?.map((output, i) => {
          const outLabel =
            output.output_type === 'execute_result' &&
            output.execution_count != null
              ? `Out[${output.execution_count}]:`
              : ''
          return (
            <Box
              key={i}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                minWidth: 0,
                mt: 0.5,
              }}
            >
              <CellPrompt label={outLabel} kind='out' />
              <Box sx={{flexGrow: 1, minWidth: 0, overflowX: 'auto', py: 0.5}}>
                <CellOutput output={output} />
              </Box>
            </Box>
          )
        })}
      </Box>
    )
  }

  // raw cell
  return (
    <Box
      component='pre'
      sx={{whiteSpace: 'pre-wrap', pl: depth * 2, pr: 1, fontSize: 13}}
    >
      {source}
    </Box>
  )
}

export default function JupyterFileViewer({file}: JupyterFileViewerProps) {
  const theme = useTheme()
  const {data, loading, error} = useFileContents(file)
  const [notebook, setNotebook] = useState<NotebookContent | null>(null)
  const [collapsedHeadings, setCollapsedHeadings] = useState<Set<number>>(
    new Set(),
  )

  useEffect(() => {
    if (data) {
      try {
        const parsed = JSON.parse(data) as NotebookContent
        setNotebook(parsed)
        setCollapsedHeadings(getInitialCollapsedState(parsed.cells))
      } catch {
        // Failed to parse
      }
    }
  }, [data])

  const language = useMemo(
    () => notebook?.metadata?.language_info?.name || 'python',
    [notebook],
  )

  const cellDepths = useMemo(
    () => (notebook ? getCellDepths(notebook.cells) : []),
    [notebook],
  )

  const hiddenCells = useMemo(
    () =>
      notebook
        ? getHiddenCells(notebook.cells, collapsedHeadings)
        : new Set<number>(),
    [notebook, collapsedHeadings],
  )

  const toggleCollapse = useCallback((index: number) => {
    setCollapsedHeadings((prev) => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
  }, [])

  if (loading) {
    return (
      <Box
        display='flex'
        justifyContent='center'
        alignItems='center'
        height='100%'
      >
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Box
        display='flex'
        justifyContent='center'
        alignItems='center'
        height='100%'
      >
        <Typography color='error'>Failed to load jupyter notebook</Typography>
      </Box>
    )
  }

  if (!notebook) {
    return null
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        width: '100%',
        minWidth: 0,
        overflow: 'hidden',
        '& pre': {
          overflowX: 'auto',
        },
        ...(theme.palette.mode === 'light' && {
          '& pre[class*="language-"]': {
            background: theme.palette.grey[100],
            textShadow: 'none',
          },
          '& code[class*="language-"]': {
            color: theme.palette.text.primary,
            textShadow: 'none',
          },
          '& .token.comment, & .token.prolog, & .token.doctype, & .token.cdata':
            {color: '#6a737d'},
          '& .token.punctuation': {color: '#24292e'},
          '& .token.property, & .token.tag, & .token.constant, & .token.symbol, & .token.deleted':
            {color: '#d73a49'},
          '& .token.boolean, & .token.number': {color: '#005cc5'},
          '& .token.selector, & .token.attr-name, & .token.string, & .token.char, & .token.builtin, & .token.inserted':
            {color: '#22863a'},
          '& .token.operator, & .token.entity, & .token.url, & .token.variable':
            {color: '#d73a49'},
          '& .token.atrule, & .token.attr-value, & .token.function, & .token.class-name, & .maybe-class-name':
            {color: '#6f42c1'},
          '& .token.keyword': {color: '#d73a49'},
          '& .token.regex, & .token.important': {color: '#e36209'},
        }),
      }}
    >
      {notebook.cells.map((cell, i) => {
        if (hiddenCells.has(i)) return null
        const sectionSize =
          cell.cell_type === 'markdown' &&
          getHeadingLevel(joinSource(cell.source)) > 0
            ? getSectionSize(notebook.cells, i)
            : 0
        const isCollapsed = collapsedHeadings.has(i)
        return (
          <Box key={i} sx={{minWidth: 0}}>
            <NotebookCellView
              cell={cell}
              language={language}
              depth={cellDepths[i] || 0}
              collapsible={sectionSize > 0}
              collapsed={isCollapsed}
              onToggleCollapse={() => toggleCollapse(i)}
            />
            {isCollapsed && sectionSize > 0 && (
              <Typography
                variant='body2'
                sx={{
                  color: 'text.secondary',
                  fontStyle: 'italic',
                  px: 2,
                  py: 0.5,
                }}
              >
                {sectionSize} {sectionSize === 1 ? 'cell' : 'cells'} hidden...
              </Typography>
            )}
          </Box>
        )
      })}
    </Box>
  )
}
