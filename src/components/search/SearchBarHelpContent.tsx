/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {Box, Button, Divider, Typography} from '@mui/material'
import React from 'react'

import useCopyToClipboard from '../../hooks/useCopyToClipboard'
import type {SearchSyntaxDefinition} from '../../legacy/components/search/SearchSyntaxes'
import Markdown from '../markdown/Markdown'

export type SearchSyntaxHelpItem = Pick<
  SearchSyntaxDefinition,
  'label' | 'badge' | 'readme' | 'examples'
> & {key: string}

interface CopyButtonProps {
  text: string
}

function CopyButton({text}: CopyButtonProps) {
  const {copied, copy} = useCopyToClipboard({resetDelayMs: 1500})

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    await copy(text)
  }

  return (
    <Button
      size='small'
      variant='outlined'
      onClick={handleCopy}
      aria-label={`Copy ${text}`}
      sx={{
        ml: 2,
        minWidth: 56,
        height: 28,
        fontSize: '0.8rem',
        textTransform: 'none',
        flexShrink: 0,
        bgcolor: 'background.paper',
        borderColor: 'divider',
        color: 'primary.main',
        fontWeight: 500,
        boxShadow: 'none',
        borderRadius: 1,
        '&:hover': {
          bgcolor: 'background.paper',
          borderColor: 'primary.main',
        },
      }}
    >
      {copied ? 'Copied' : 'Copy'}
    </Button>
  )
}

export interface SearchBarHelpContentProps {
  items: SearchSyntaxHelpItem[]
}

export const SearchBarHelpContent: React.FC<SearchBarHelpContentProps> = ({
  items,
}) => {
  return (
    <Box sx={{color: 'text.primary'}}>
      <Typography
        variant='body1'
        sx={{
          color: 'text.secondary',
          fontSize: '0.95rem',
          lineHeight: 1.6,
          mb: 2.5,
        }}
      >
        The search bar is a fast way to start a query. As you type a keyword or
        query, it suggests queries and metainfo names based on your search
        history and the available data. It supports the following syntaxes.
      </Typography>

      {items.map((item) => (
        <React.Fragment key={item.key}>
          <Divider sx={{my: 2.5}} />
          <Box sx={{mb: 2}}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                flexWrap: 'wrap',
                mb: 0.75,
              }}
            >
              <Typography
                component='span'
                sx={{
                  fontWeight: 700,
                  fontSize: '1rem',
                  color: 'text.primary',
                }}
              >
                {item.label}
              </Typography>
              {item.badge && (
                <Box
                  component='span'
                  sx={{
                    fontFamily: 'monospace',
                    fontSize: '0.8125rem',
                    px: 1,
                    py: 0.25,
                    borderRadius: 1,
                    bgcolor: 'action.hover',
                    color: 'text.secondary',
                    fontWeight: 500,
                    letterSpacing: 0,
                  }}
                >
                  {item.badge}
                </Box>
              )}
            </Box>

            {item.readme && (
              <Box
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.875rem',
                  lineHeight: 1.5,
                  mb: 1.5,
                  '& p': {
                    m: 0,
                    color: 'text.secondary',
                    fontSize: '0.875rem',
                    lineHeight: 1.5,
                  },
                }}
              >
                <Markdown content={item.readme} />
              </Box>
            )}

            {item.examples.map((example) => (
              <Box
                key={example}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 1.25,
                  px: 2,
                  mb: 1,
                  bgcolor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1.5,
                  '&:last-child': {
                    mb: 0,
                  },
                }}
              >
                <Typography
                  component='code'
                  sx={{
                    fontFamily: 'monospace',
                    fontSize: '0.875rem',
                    color: 'text.primary',
                    letterSpacing: 0,
                    userSelect: 'all',
                    flex: 1,
                    minWidth: 0,
                    overflowX: 'auto',
                  }}
                >
                  {example}
                </Typography>
                <CopyButton text={example} />
              </Box>
            ))}
          </Box>
        </React.Fragment>
      ))}
    </Box>
  )
}

export default SearchBarHelpContent
