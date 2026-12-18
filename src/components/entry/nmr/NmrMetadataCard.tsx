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
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Link,
  Stack,
  Typography,
} from '@mui/material'
import {Link as RouterLink} from '@tanstack/react-router'
import React from 'react'

import {CardHeader} from '../../cards/CardHeader'
import {DescriptionOutlinedIcon, PolylineIcon} from '../../misc/icons'
import type {NmrEntryMetadataSummary} from './nmrArchiveAdapter'

function MetadataRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        gap: 2,
      }}
    >
      <Typography variant='body2' color='text.secondary' sx={{flexShrink: 0}}>
        {label}
      </Typography>
      <Typography
        variant='body2'
        component='div'
        sx={{textAlign: 'right', overflowWrap: 'anywhere', fontWeight: 500}}
      >
        {value ?? '—'}
      </Typography>
    </Box>
  )
}

function formatDoiHref(doi: string): string {
  if (/^https?:\/\//i.test(doi)) return doi
  return `https://doi.org/${doi.replace(/^doi:\s*/i, '')}`
}

export type NmrMetadataCardProps = {
  summary: NmrEntryMetadataSummary
  uploadId?: string
  entryBasePath?: string
}

export const NmrMetadataCard: React.FC<NmrMetadataCardProps> = ({
  summary,
  uploadId,
  entryBasePath,
}) => {
  const codeText = summary.programName
    ? summary.programVersion
      ? `${summary.programName} ${summary.programVersion}`
      : summary.programName
    : undefined

  const xcText = summary.xcFunctional
    ? summary.jacobsLadder
      ? `${summary.xcFunctional} (${summary.jacobsLadder})`
      : summary.xcFunctional
    : summary.jacobsLadder

  const extDbText =
    summary.externalDbLabel && summary.externalDbCode
      ? `${summary.externalDbLabel}: ${summary.externalDbCode}`
      : summary.externalDbCode || summary.externalDbLabel

  const latticeLengths = summary.lattice
    ? `${summary.lattice.a.toFixed(3)}, ${summary.lattice.b.toFixed(3)}, ${summary.lattice.c.toFixed(3)} Å`
    : undefined
  const latticeAngles = summary.lattice
    ? `${summary.lattice.alpha.toFixed(1)}°, ${summary.lattice.beta.toFixed(1)}°, ${summary.lattice.gamma.toFixed(1)}°`
    : undefined

  return (
    <Card
      variant='outlined'
      sx={{height: '100%', display: 'flex', flexDirection: 'column'}}
    >
      <CardHeader title='Calculation & CCP-NC Metadata' />
      <CardContent sx={{flex: 1, pt: 1, '&:last-child': {pb: 2}}}>
        <Stack spacing={1.5}>
          <Stack spacing={0.75}>
            <Typography
              variant='overline'
              color='text.secondary'
              sx={{lineHeight: 1.4}}
            >
              Material & Structure
            </Typography>
            <MetadataRow
              label='Chemical name'
              value={summary.chemicalName || '—'}
            />
            <MetadataRow
              label='Formula (Hill)'
              value={summary.formulaHill || '—'}
            />
            {summary.formulaReduced &&
              summary.formulaReduced !== summary.formulaHill && (
                <MetadataRow
                  label='Reduced formula'
                  value={summary.formulaReduced}
                />
              )}
            {summary.spaceGroup && (
              <MetadataRow label='Space group' value={summary.spaceGroup} />
            )}
            {latticeLengths && (
              <MetadataRow label='a, b, c' value={latticeLengths} />
            )}
            {latticeAngles && (
              <MetadataRow label='α, β, γ' value={latticeAngles} />
            )}
            {summary.lattice && (
              <MetadataRow
                label='Cell volume'
                value={`${summary.lattice.volume.toFixed(2)} Å³`}
              />
            )}
          </Stack>

          <Divider />

          <Stack spacing={0.75}>
            <Typography
              variant='overline'
              color='text.secondary'
              sx={{lineHeight: 1.4}}
            >
              DFT & NMR Calculation
            </Typography>
            <MetadataRow label='DFT code' value={codeText || '—'} />
            <MetadataRow label='XC functional' value={xcText || '—'} />
            <MetadataRow
              label='Plane-wave cutoff'
              value={
                summary.cutoffEnergyEv !== undefined
                  ? `${Math.round(summary.cutoffEnergyEv)} eV`
                  : '—'
              }
            />
            <MetadataRow label='k-point mesh' value={summary.kMeshGrid || '—'} />
            {summary.workflowName && (
              <MetadataRow label='Workflow' value={summary.workflowName} />
            )}
          </Stack>

          <Divider />

          <Stack spacing={0.75}>
            <Typography
              variant='overline'
              color='text.secondary'
              sx={{lineHeight: 1.4}}
            >
              CCP-NC Provenance
            </Typography>
            <MetadataRow
              label='License'
              value={
                summary.license ? (
                  <Chip size='small' label={summary.license} variant='outlined' />
                ) : (
                  '—'
                )
              }
            />
            {summary.immutableId && (
              <MetadataRow label='CCP-NC ID' value={summary.immutableId} />
            )}
            <MetadataRow label='External DB ref' value={extDbText || '—'} />
            <MetadataRow
              label='DOI'
              value={
                summary.doi ? (
                  <Link
                    href={formatDoiHref(summary.doi)}
                    target='_blank'
                    rel='noopener noreferrer'
                    underline='hover'
                  >
                    {summary.doi}
                  </Link>
                ) : (
                  '—'
                )
              }
            />
            {summary.structuralNotes && (
              <MetadataRow
                label='Structure notes'
                value={summary.structuralNotes}
              />
            )}
            {summary.uploaderNotes && (
              <MetadataRow
                label='Author notes'
                value={summary.uploaderNotes}
              />
            )}
          </Stack>

          {(summary.elnTarget || uploadId || entryBasePath) && (
            <>
              <Divider />
              <Box sx={{display: 'flex', gap: 1, flexWrap: 'wrap'}}>
                {summary.elnTarget ? (
                  <Button
                    size='small'
                    variant='outlined'
                    component={RouterLink}
                    to={`/projects/${summary.elnTarget.uploadId}/entries/${summary.elnTarget.entryId}`}
                    startIcon={<DescriptionOutlinedIcon />}
                  >
                    Open Metadata ELN
                  </Button>
                ) : uploadId ? (
                  <Button
                    size='small'
                    variant='outlined'
                    component={RouterLink}
                    to={`/projects/${uploadId}/files`}
                    startIcon={<DescriptionOutlinedIcon />}
                  >
                    Project Files / ELN
                  </Button>
                ) : null}
                {entryBasePath && (
                  <Button
                    size='small'
                    variant='text'
                    component={RouterLink}
                    to={`${entryBasePath}/connectivity`}
                    startIcon={<PolylineIcon />}
                  >
                    Workflow Connectivity
                  </Button>
                )}
              </Box>
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}
