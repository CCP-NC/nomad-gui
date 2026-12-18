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
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import {useParams} from '@tanstack/react-router'
import React, {useCallback, useMemo, useState} from 'react'

import {getNmrEntryOverviewOptions} from '../../../api/queries'
import useApi from '../../../api/useApi'
import type {EntryMetadataResponse} from '../../../models/graphResponseModels'
import {OpenInNewIcon, ScienceIcon} from '../../misc/icons'
import {NmrIsotopeSettingsDialog} from '../../search/nmr/NmrIsotopeSettingsDialog'
import {
  getMagresViewExtension,
  openEntryInMagresView,
} from './magresViewHandoff'
import {
  type ElementReferencing,
  buildMattervizStructure,
  computeSiteEquivalenceDeviations,
  extractNmrEntrySummary,
  getSiteAtomIndices,
  getSiteKey,
} from './nmrArchiveAdapter'
import {NmrEntrySitesTable} from './NmrEntrySitesTable'
import {NmrMetadataCard} from './NmrMetadataCard'
import {NmrSpectrum1D} from './NmrSpectrum1D'
import {NmrStructureViewer} from './NmrStructureViewer'

async function launchMagresViewSafe(
  api: NonNullable<ReturnType<typeof useApi>>,
  uploadId: string,
  mainfile: string,
  modelName: string | undefined,
): Promise<string | null> {
  try {
    await openEntryInMagresView({api, uploadId, mainfile, modelName})
    return null
  } catch (err) {
    return err instanceof Error
      ? err.message
      : 'Could not open entry in MagresView 2.'
  }
}

export type NmrEntryOverviewProps = {
  entry: EntryMetadataResponse
}

export const NmrEntryOverview: React.FC<NmrEntryOverviewProps> = ({entry}) => {
  const api = useApi()
  const {datasetId, appPath, entryId: routeEntryId, projectId} = useParams({
    strict: false,
  }) as {
    datasetId?: string
    appPath?: string
    entryId?: string
    projectId?: string
  }
  const entryId = String(entry.entry_id || routeEntryId || '')
  const uploadId = entry.upload_id ? String(entry.upload_id) : undefined
  const mainfile = entry.mainfile ? String(entry.mainfile) : undefined

  const entryBasePath = useMemo(() => {
    if (!entryId) return undefined
    if (datasetId) return `/datasets/${datasetId}/${entryId}`
    if (appPath) return `/apps/${appPath}/${entryId}`
    if (projectId) return `/projects/${projectId}/entries/${entryId}`
    return undefined
  }, [datasetId, appPath, projectId, entryId])

  const {
    data: archive,
    isLoading,
    error,
  } = useQuery({
    ...getNmrEntryOverviewOptions(api!, entryId),
    enabled: Boolean(api && entryId),
  })

  const [selectedElementState, setSelectedElementState] = useState<string>('')
  const [selectedSiteKey, setSelectedSiteKey] = useState<string | null>(null)
  const [referencingByElement, setReferencingByElement] = useState<
    Record<string, ElementReferencing>
  >({})
  const [isotopeDialogOpen, setIsotopeDialogOpen] = useState(false)
  const [mvLaunching, setMvLaunching] = useState(false)
  const [mvError, setMvError] = useState<string | null>(null)

  const nmrSites = useMemo(
    () => archive?.results?.properties?.spectroscopic?.nmr_sites ?? [],
    [archive],
  )

  const elements = useMemo(() => {
    const seen = new Set<string>()
    for (const s of nmrSites) {
      if (s.element) seen.add(s.element)
    }
    return Array.from(seen).sort()
  }, [nmrSites])

  const selectedElement = useMemo(() => {
    if (selectedElementState && elements.includes(selectedElementState)) {
      return selectedElementState
    }
    return elements[0] ?? ''
  }, [selectedElementState, elements])

  const structureResult = useMemo(
    () => buildMattervizStructure(archive),
    [archive],
  )

  const summary = useMemo(
    () => extractNmrEntrySummary(archive, entry),
    [archive, entry],
  )

  const deviationsBySiteKey = useMemo(
    () => computeSiteEquivalenceDeviations(nmrSites, archive),
    [nmrSites, archive],
  )

  const highlightedSiteInfo = useMemo(() => {
    if (!selectedSiteKey) {
      return {indices: [] as number[], label: undefined as string | undefined}
    }
    for (let i = 0; i < nmrSites.length; i++) {
      const s = nmrSites[i]
      if (getSiteKey(s, i) === selectedSiteKey) {
        return {
          indices: getSiteAtomIndices(s),
          label: s.site_label || `${s.element || 'X'}_${i + 1}`,
        }
      }
    }
    return {indices: [] as number[], label: undefined as string | undefined}
  }, [nmrSites, selectedSiteKey])

  const handleSelectSite = useCallback(
    (nextKey: string | null) => {
      setSelectedSiteKey(nextKey)
      if (!nextKey) return
      for (let i = 0; i < nmrSites.length; i++) {
        const s = nmrSites[i]
        if (getSiteKey(s, i) === nextKey && s.element) {
          setSelectedElementState(s.element)
          break
        }
      }
    },
    [nmrSites],
  )

  const handleChangeReferencing = useCallback(
    (element: string, next: ElementReferencing) => {
      setReferencingByElement((prev) => ({...prev, [element]: next}))
    },
    [],
  )

  const canOpenInMagresView = Boolean(
    api && uploadId && mainfile && getMagresViewExtension(mainfile),
  )

  const handleOpenMagresView = useCallback(async () => {
    if (!api || !uploadId || !mainfile) return
    setMvError(null)
    setMvLaunching(true)
    const errMsg = await launchMagresViewSafe(
      api,
      uploadId,
      mainfile,
      summary.chemicalName || summary.formulaHill,
    )
    setMvLaunching(false)
    if (errMsg) setMvError(errMsg)
  }, [api, uploadId, mainfile, summary.chemicalName, summary.formulaHill])

  if (isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton variant='rounded' height={48} />
        <Grid container spacing={2}>
          <Grid size={{xs: 12, lg: 7}}>
            <Skeleton variant='rounded' height={520} />
          </Grid>
          <Grid size={{xs: 12, lg: 5}}>
            <Skeleton variant='rounded' height={520} />
          </Grid>
        </Grid>
        <Skeleton variant='rounded' height={340} />
        <Skeleton variant='rounded' height={320} />
      </Stack>
    )
  }

  if (error) {
    return (
      <Alert severity='error'>
        Could not load ssNMR overview data:{' '}
        {error instanceof Error ? error.message : String(error)}
      </Alert>
    )
  }

  return (
    <Stack spacing={2.5} data-testid='nmr-entry-overview'>
      {/* Top ssNMR Action Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          p: 1.5,
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Box sx={{minWidth: 0}}>
          <Typography variant='h6' sx={{lineHeight: 1.25}}>
            {summary.chemicalName ||
              summary.formulaHill ||
              String(entry.entry_name || entryId)}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {[
              summary.formulaHill &&
              summary.formulaHill !== summary.chemicalName
                ? summary.formulaHill
                : null,
              `${nmrSites.length} unique NMR site${nmrSites.length === 1 ? '' : 's'}`,
              summary.programName
                ? `${summary.programName}${summary.programVersion ? ` ${summary.programVersion}` : ''}`
                : null,
              summary.xcFunctional || null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </Typography>
        </Box>

        <Box sx={{display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap'}}>
          <Button
            size='small'
            variant='outlined'
            startIcon={<ScienceIcon />}
            onClick={() => setIsotopeDialogOpen(true)}
          >
            Isotope Settings
          </Button>
          {canOpenInMagresView && (
            <Tooltip title='Open this .magres file in MagresView 2 for Euler angle pairs, shift referencing, dipolar/J-coupling inspection, and SIMPSON / mrsimulator export'>
              <span>
                <Button
                  size='small'
                  variant='contained'
                  disabled={mvLaunching}
                  startIcon={
                    mvLaunching ? (
                      <CircularProgress size={16} color='inherit' />
                    ) : (
                      <OpenInNewIcon />
                    )
                  }
                  onClick={() => void handleOpenMagresView()}
                >
                  Open in MagresView 2
                </Button>
              </span>
            </Tooltip>
          )}
        </Box>
      </Box>

      {mvError && (
        <Alert severity='warning' onClose={() => setMvError(null)}>
          {mvError}
        </Alert>
      )}

      {/* Row 1: Inline 3D Structure & NMR Tensors + Metadata Card */}
      <Grid container spacing={2.5} alignItems='stretch'>
        <Grid size={{xs: 12, xl: 7}}>
          <NmrStructureViewer
            structure={structureResult?.structure ?? null}
            hasShielding={structureResult?.hasShielding ?? false}
            hasEfg={structureResult?.hasEfg ?? false}
            elements={elements}
            highlightedAtomIndices={highlightedSiteInfo.indices}
            highlightedSiteLabel={highlightedSiteInfo.label}
            onClearHighlight={() => setSelectedSiteKey(null)}
          />
        </Grid>
        <Grid size={{xs: 12, xl: 5}}>
          <NmrMetadataCard
            summary={summary}
            uploadId={uploadId}
            entryBasePath={entryBasePath}
          />
        </Grid>
      </Grid>

      {/* Row 2: Quick 1D NMR Spectrum */}
      {elements.length > 0 && (
        <NmrSpectrum1D
          sites={nmrSites}
          elements={elements}
          selectedElement={selectedElement}
          onSelectElement={setSelectedElementState}
          selectedSiteKey={selectedSiteKey}
          onSelectSite={handleSelectSite}
          referencingByElement={referencingByElement}
          onChangeReferencing={handleChangeReferencing}
        />
      )}

      {/* Row 3: Per-Site NMR Summary Table */}
      <NmrEntrySitesTable
        entryId={entryId}
        sites={nmrSites}
        selectedElement={selectedElement}
        selectedSiteKey={selectedSiteKey}
        onSelectSite={handleSelectSite}
        onOpenIsotopeSettings={() => setIsotopeDialogOpen(true)}
        referencingByElement={referencingByElement}
        deviationsBySiteKey={deviationsBySiteKey}
      />

      <NmrIsotopeSettingsDialog
        open={isotopeDialogOpen}
        onClose={() => setIsotopeDialogOpen(false)}
        activeElements={elements}
      />
    </Stack>
  )
}
