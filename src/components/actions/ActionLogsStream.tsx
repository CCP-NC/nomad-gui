import {
  Alert,
  Box,
  CircularProgress,
  IconButton,
  TextField,
  Theme,
  Typography,
} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import React, {ReactNode, useEffect, useMemo, useRef, useState} from 'react'
import {VList, VListHandle} from 'virtua'

import {getActionLogsOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {ArrowUpIcon, KeyboardArrowDownIcon, SearchIcon} from '../misc/icons'
import {useActionLogStream} from './useActionLogStream'

type ActionLogsStreamProps = {
  instanceId: string
  status: string
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function renderSearchHighlight(text: string, search: string): ReactNode {
  const term = search.trim()
  if (!term) return text

  const regex = new RegExp(escapeRegExp(term), 'gi')
  const nodes: ReactNode[] = []
  let cursor = 0
  let key = 0

  for (const match of text.matchAll(regex)) {
    const index = match.index ?? 0
    if (index > cursor) {
      nodes.push(text.slice(cursor, index))
    }
    nodes.push(
      <Box
        key={`match-${key++}`}
        component='mark'
        sx={{
          backgroundColor: 'rgba(255, 214, 10, 0.35)',
          color: 'inherit',
          px: 0,
          borderRadius: 0.5,
        }}
      >
        {match[0]}
      </Box>,
    )
    cursor = index + match[0].length
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor))
  }

  return nodes.length === 0 ? text : nodes
}

export default function ActionLogsStream({
  instanceId,
  status,
}: ActionLogsStreamProps) {
  const api = useApi()
  const listRef = useRef<VListHandle>()
  const [search, setSearch] = useState('')
  const [activeResult, setActiveResult] = useState(0)
  const [streamFirstLine, setStreamFirstLine] = useState(1)
  const streaming = status === 'RUNNING' || status === 'PENDING'

  const {
    data: logsResponse,
    error,
    isPending,
    isRefetching,
  } = useQuery({
    ...getActionLogsOptions(api!, instanceId),
    enabled: !streaming,
  })

  useActionLogStream(instanceId, streaming, setStreamFirstLine)

  const firstLine = streaming ? streamFirstLine : (logsResponse?.firstLine ?? 1)
  const logs = logsResponse?.logs ?? ''
  const showTruncatedWarning = firstLine !== 1

  const lines = useMemo(() => {
    if (!logs) return []
    return logs.split(/\r?\n/)
  }, [logs])

  const searchResults = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return []
    return lines
      .map((line, index) => ({line, index}))
      .filter(({line}) => line.toLowerCase().includes(term))
      .map(({index}) => index)
  }, [lines, search])

  const hasSearch = search.trim().length > 0
  const resultCount = searchResults.length
  const emptyStateMessage =
    streaming || isPending || !logsResponse
      ? 'Connecting to log stream'
      : 'This action does not contain logs'

  const jumpToResult = (nextResult: number) => {
    if (!listRef.current || resultCount === 0) return
    const normalized = ((nextResult % resultCount) + resultCount) % resultCount
    setActiveResult(normalized)
    listRef.current.scrollToIndex(searchResults[normalized], {align: 'center'})
  }

  useEffect(() => {
    setActiveResult(0)
    setStreamFirstLine(1)
  }, [instanceId])

  useEffect(() => {
    setActiveResult(0)
  }, [search])

  useEffect(() => {
    if (resultCount === 0 || activeResult < resultCount) return
    setActiveResult(resultCount - 1)
  }, [resultCount, activeResult])

  // Auto-scroll to bottom on fresh streaming updates unless user is searching.
  useEffect(() => {
    if (!listRef.current || lines.length === 0 || hasSearch) {
      return
    }
    listRef.current.scrollToIndex(lines.length - 1, {align: 'end'})
  }, [lines.length, hasSearch])

  return (
    <Box
      sx={(theme: Theme) => ({
        backgroundColor: theme.palette.mode === 'dark' ? '#1e1e1e' : '#2d2d2d',
        color: '#d4d4d4',
        borderRadius: 1,
        height: '600px',
        overflow: 'hidden',
        fontFamily: 'monospace',
        position: 'relative',
        fontSize: '0.85rem',
        display: 'flex',
        flexDirection: 'column',
      })}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: 'rgba(0,0,0,0.15)',
        }}
      >
        <SearchIcon sx={{fontSize: 18, color: '#9e9e9e'}} />
        <TextField
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              jumpToResult(activeResult + (e.shiftKey ? -1 : 1))
            }
          }}
          placeholder='Search logs'
          size='small'
          variant='outlined'
          fullWidth
          slotProps={{
            input: {
              sx: {
                color: '#d4d4d4',
                fontFamily: 'monospace',
                fontSize: '0.82rem',
              },
            },
          }}
        />
        <Typography sx={{fontSize: '0.75rem', color: '#9e9e9e', minWidth: 58}}>
          {hasSearch
            ? `${resultCount === 0 ? 0 : activeResult + 1}/${resultCount}`
            : '--'}
        </Typography>
        <IconButton
          size='small'
          onClick={() => jumpToResult(activeResult - 1)}
          disabled={resultCount === 0}
          sx={{color: '#d4d4d4'}}
        >
          <ArrowUpIcon fontSize='small' />
        </IconButton>
        <IconButton
          size='small'
          onClick={() => jumpToResult(activeResult + 1)}
          disabled={resultCount === 0}
          sx={{color: '#d4d4d4'}}
        >
          <KeyboardArrowDownIcon fontSize='small' />
        </IconButton>
      </Box>
      {showTruncatedWarning && (
        <Alert severity='warning' sx={{borderRadius: 0}}>
          Showing logs from line {firstLine}. Earlier lines are not included.
        </Alert>
      )}

      {error ? (
        <Typography color='error' sx={{p: 2}}>
          Error: {error.message}
        </Typography>
      ) : (
        <Box sx={{flex: 1, minHeight: 0}}>
          <VList
            style={{height: '100%', width: '100%'}}
            ref={listRef as React.RefObject<VListHandle>}
          >
            {(lines.length > 0 ? lines : [emptyStateMessage]).map(
              (line, index) => {
                const isMatchedLine =
                  resultCount > 0 && searchResults[activeResult] === index
                return (
                  <Box
                    key={`${index}-${line}`}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      px: 1.5,
                      py: 0.15,
                      minHeight: 22,
                      backgroundColor: isMatchedLine
                        ? 'rgba(255, 214, 10, 0.12)'
                        : 'transparent',
                      borderLeft: isMatchedLine
                        ? '2px solid rgba(255, 214, 10, 0.6)'
                        : '2px solid transparent',
                    }}
                  >
                    <Box
                      component='span'
                      sx={{
                        width: 54,
                        flexShrink: 0,
                        pr: 1.5,
                        textAlign: 'right',
                        color: '#8b8b8b',
                        userSelect: 'none',
                      }}
                    >
                      {firstLine + index}
                    </Box>
                    <Box
                      component='span'
                      sx={{
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                        color: '#d4d4d4',
                        flex: 1,
                      }}
                    >
                      {renderSearchHighlight(line, search)}
                    </Box>
                  </Box>
                )
              },
            )}
          </VList>
        </Box>
      )}

      {streaming && !error && isRefetching && (
        <Box sx={{position: 'absolute', top: 16, right: 16}}>
          <CircularProgress size={20} sx={{color: '#d4d4d4'}} />
        </Box>
      )}
    </Box>
  )
}
