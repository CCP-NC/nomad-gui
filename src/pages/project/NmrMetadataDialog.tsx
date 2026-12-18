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
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  MenuItem,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import {useQueryClient} from '@tanstack/react-query'
import React, {useCallback, useEffect, useMemo, useState} from 'react'

import {queryKeys} from '../../api/queryKeys'
import useApi from '../../api/useApi'
import {ScienceIcon} from '../../components/misc/icons'
import {useSnackbar} from '../../components/snackbar/useSnackbar'

const ELN_M_DEF =
  'nomad_oasis_schema_parser_plugin.schema_packages.eln_metadata.CCPNCMetadataELN'

export const NMR_UPLOADED_EVENT = 'ccpnc:nmr-files-uploaded'

export function dispatchNmrFilesUploaded(
  projectId: string,
  magresPaths: string[],
): void {
  if (magresPaths.length === 0) return
  window.dispatchEvent(
    new CustomEvent(NMR_UPLOADED_EVENT, {
      detail: {projectId, magresPaths},
    }),
  )
}

type LicenseOption = 'CC BY 4.0' | 'PDDL v1.0' | 'ODC BY v1.0'
type ExtDbOption = 'n/a' | 'csd' | 'icsd' | 'cod' | 'other'

const LICENSE_OPTIONS: Array<{
  value: LicenseOption
  label: string
  hint: string
}> = [
  {
    value: 'CC BY 4.0',
    label: 'CC BY 4.0',
    hint: 'Attribution required',
  },
  {
    value: 'PDDL v1.0',
    label: 'PDDL v1.0',
    hint: 'Public domain dedication',
  },
  {
    value: 'ODC BY v1.0',
    label: 'ODC BY v1.0',
    hint: 'Open Data Commons Attribution',
  },
]

type PerEntryMeta = {
  mainfile: string
  formula?: string
  chemical_name: string
  external_database_name: ExtDbOption
  external_database_name_other: string
  external_database_reference_code: string
  structural_descriptor_notes: string
}

type SharedMeta = {
  license: LicenseOption
  doi: string
  orcid_id: string
  uploader_author_notes: string
}

function emptyPerEntry(mainfile: string, formula?: string): PerEntryMeta {
  return {
    mainfile,
    formula,
    chemical_name: '',
    external_database_name: 'n/a',
    external_database_name_other: '',
    external_database_reference_code: '',
    structural_descriptor_notes: '',
  }
}

function stemMetadataPath(mainfile: string): {dir: string; fileName: string} {
  const parts = mainfile.split('/')
  const base = parts.pop() || mainfile
  const dir = parts.join('/')
  const stem = base.replace(/\.magres$/i, '')
  return {dir, fileName: `${stem}_metadata.archive.json`}
}

function encodePathSegments(rawPath: string): string {
  return rawPath
    .split('/')
    .filter((seg) => seg.length > 0)
    .map((seg) => encodeURIComponent(seg))
    .join('/')
}

const EMPTY_PATHS: string[] = []

function buildElnJson(
  shared: SharedMeta,
  entry: PerEntryMeta,
  mainEntries: string[],
): string {
  const data: Record<string, unknown> = {
    m_def: ELN_M_DEF,
    main_entry: mainEntries[0] || entry.mainfile,
    main_entries: mainEntries,
    license: shared.license,
    trigger_update_main_metadata: true,
  }
  if (shared.doi.trim()) data.doi = shared.doi.trim()
  if (shared.orcid_id.trim()) data.orcid_id = shared.orcid_id.trim()
  if (shared.uploader_author_notes.trim()) {
    data.uploader_author_notes = shared.uploader_author_notes.trim()
  }
  if (entry.chemical_name.trim()) {
    data.chemical_name = entry.chemical_name.trim()
  }
  if (entry.external_database_name && entry.external_database_name !== 'n/a') {
    data.external_database_name = entry.external_database_name
  }
  if (
    entry.external_database_name === 'other' &&
    entry.external_database_name_other.trim()
  ) {
    data.external_database_name_other =
      entry.external_database_name_other.trim().toLowerCase()
  }
  if (entry.external_database_reference_code.trim()) {
    data.external_database_reference_code =
      entry.external_database_reference_code.trim()
  }
  if (entry.structural_descriptor_notes.trim()) {
    data.structural_descriptor_notes = entry.structural_descriptor_notes.trim()
  }
  return JSON.stringify({data}, null, 2) + '\n'
}

export type NmrMetadataDialogProps = {
  open: boolean
  projectId: string
  /** Optional list of just-uploaded .magres paths (shown even before processing completes) */
  initialMagresPaths?: string[]
  onClose: () => void
}

export const NmrMetadataDialog: React.FC<NmrMetadataDialogProps> = ({
  open,
  projectId,
  initialMagresPaths = EMPTY_PATHS,
  onClose,
}) => {
  const api = useApi()
  const queryClient = useQueryClient()
  const {showSnackbar} = useSnackbar()

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<string | null>(null)
  const [shared, setShared] = useState<SharedMeta>({
    license: 'CC BY 4.0',
    doi: '',
    orcid_id: '',
    uploader_author_notes: '',
  })
  const [sameForAll, setSameForAll] = useState(true)
  const [entries, setEntries] = useState<PerEntryMeta[]>([])

  const loadExisting = useCallback(async () => {
    if (!api || !open) return
    setLoading(true)
    try {
      // 1. Discover all .magres files in this project
      const encodedProjectId = encodeURIComponent(projectId)
      const entriesRes = (await api.get(
        `/uploads/${encodedProjectId}/entries?page_size=200`,
      )) as {data?: Array<Record<string, any>>}
      const apiEntries = entriesRes?.data || []
      const magresMap = new Map<string, string | undefined>()
      for (const e of apiEntries) {
        const mf = String(e.mainfile || '')
        if (mf.toLowerCase().endsWith('.magres')) {
          const formula =
            e.entry_metadata?.results?.material?.chemical_formula_hill ||
            undefined
          magresMap.set(mf, formula)
        }
      }
      for (const p of initialMagresPaths) {
        if (p.toLowerCase().endsWith('.magres') && !magresMap.has(p)) {
          magresMap.set(p, undefined)
        }
      }

      const sortedPaths = Array.from(magresMap.keys()).sort()
      if (sortedPaths.length === 0) {
        setEntries([])
        setLoading(false)
        return
      }

      // 2. Read shared metadata.archive.json if present
      let sharedData: Record<string, any> = {}
      try {
        const rawShared = await api.get(
          `/uploads/${projectId}/raw/metadata.archive.json`,
        )
        sharedData =
          (typeof rawShared === 'string'
            ? JSON.parse(rawShared)
            : rawShared
          )?.data || {}
      } catch {
        // No shared ELN yet
      }

      // 3. Read any per-entry <stem>_metadata.archive.json files
      let foundPerEntry = false
      const loadedEntries: PerEntryMeta[] = await Promise.all(
        sortedPaths.map(async (mf) => {
          const formula = magresMap.get(mf)
          const {dir, fileName} = stemMetadataPath(mf)
          const fullPath = dir ? `${dir}/${fileName}` : fileName
          let perData: Record<string, any> | null = null
          try {
            const rawPer = await api.get(
              `/uploads/${encodedProjectId}/raw/${encodePathSegments(fullPath)}`,
            )
            perData =
              (typeof rawPer === 'string' ? JSON.parse(rawPer) : rawPer)
                ?.data || null
            if (perData) foundPerEntry = true
          } catch {
            // No per-entry ELN
          }
          const src = perData || sharedData
          return {
            mainfile: mf,
            formula,
            chemical_name: String(src.chemical_name || ''),
            external_database_name:
              (src.external_database_name as ExtDbOption) || 'n/a',
            external_database_name_other: String(
              src.external_database_name_other || '',
            ),
            external_database_reference_code: String(
              src.external_database_reference_code || '',
            ),
            structural_descriptor_notes: String(
              src.structural_descriptor_notes || '',
            ),
          }
        }),
      )

      const lic = sharedData.license as LicenseOption | undefined
      setShared({
        license:
          lic && LICENSE_OPTIONS.some((o) => o.value === lic)
            ? lic
            : 'CC BY 4.0',
        doi: String(sharedData.doi || ''),
        orcid_id: String(sharedData.orcid_id || ''),
        uploader_author_notes: String(sharedData.uploader_author_notes || ''),
      })
      setEntries(loadedEntries)
      setSameForAll(loadedEntries.length <= 1 || !foundPerEntry)
    } catch (err) {
      showSnackbar(`Could not load NMR metadata: ${(err as Error).message}`, {
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [api, open, projectId, initialMagresPaths, showSnackbar])

  useEffect(() => {
    if (open) {
      void loadExisting()
    }
  }, [open, loadExisting])

  const updateEntry = (index: number, patch: Partial<PerEntryMeta>) => {
    setEntries((prev) =>
      prev.map((row, idx) => (idx === index ? {...row, ...patch} : row)),
    )
  }

  const copyFirstRowToAll = () => {
    if (entries.length < 2) return
    const first = entries[0]
    setEntries((prev) =>
      prev.map((row, idx) =>
        idx === 0
          ? row
          : {
              ...row,
              chemical_name: first.chemical_name,
              external_database_name: first.external_database_name,
              external_database_name_other: first.external_database_name_other,
              external_database_reference_code:
                first.external_database_reference_code,
              structural_descriptor_notes: first.structural_descriptor_notes,
            },
      ),
    )
  }

  const waitForUploadIdle = async () => {
    if (!api) return
    const encodedProjectId = encodeURIComponent(projectId)
    for (let attempt = 0; attempt < 30; attempt++) {
      const res = (await api.get(`/uploads/${encodedProjectId}`)) as {
        data?: {process_running?: boolean}
      }
      if (!res?.data?.process_running) return
      setSaveStatus('Waiting for current upload processing to finish...')
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }

  const putBatchWithRetry = async (
    dir: string,
    files: Array<{fileName: string; content: string}>,
    triggerProcessing: boolean,
  ) => {
    if (!api || files.length === 0) return
    const encodedProjectId = encodeURIComponent(projectId)
    const encodedDir = encodePathSegments(dir)
    const cleanDir = encodedDir ? `${encodedDir}/` : ''

    for (let attempt = 0; attempt < 20; attempt++) {
      await waitForUploadIdle()
      const fd = new FormData()
      for (const f of files) {
        fd.append(
          'file',
          new File([f.content], f.fileName, {type: 'application/json'}),
        )
      }
      try {
        await api.put(
          `uploads/${encodedProjectId}/raw/${cleanDir}`,
          fd,
          {},
          {
            overwrite_if_exists: true,
            trigger_processing: triggerProcessing,
          },
        )
        return
      } catch (err) {
        const msg = (err as Error)?.message || ''
        if (msg.toLowerCase().includes('blocked') && attempt < 19) {
          setSaveStatus('Waiting for upload lock to clear...')
          await new Promise((resolve) => setTimeout(resolve, 1000))
          continue
        }
        throw err
      }
    }
  }

  const handleSave = async () => {
    if (!api || entries.length === 0) return
    setSaving(true)
    setSaveStatus('Checking upload status...')
    try {
      const encodedProjectId = encodeURIComponent(projectId)
      const allPaths = entries.map((e) => e.mainfile)
      const filesByDir = new Map<
        string,
        Array<{fileName: string; content: string}>
      >()
      const addFile = (dir: string, fileName: string, content: string) => {
        const list = filesByDir.get(dir) || []
        list.push({fileName, content})
        filesByDir.set(dir, list)
      }

      if (sameForAll || entries.length === 1) {
        // Remove any stale per-entry ELNs so they cannot override shared metadata
        await waitForUploadIdle()
        for (const entry of entries) {
          const {dir, fileName} = stemMetadataPath(entry.mainfile)
          const fullPath = dir ? `${dir}/${fileName}` : fileName
          try {
            await api.delete(
              `uploads/${encodedProjectId}/raw/${encodePathSegments(fullPath)}?trigger_processing=false`,
            )
          } catch {
            // Ignore 404 when no per-entry ELN exists
          }
        }
        const jsonContent = buildElnJson(shared, entries[0], allPaths)
        addFile('', 'metadata.archive.json', jsonContent)
      } else {
        const sharedContent = buildElnJson(
          shared,
          emptyPerEntry(allPaths[0]),
          allPaths,
        )
        addFile('', 'metadata.archive.json', sharedContent)

        for (const entry of entries) {
          const {dir, fileName} = stemMetadataPath(entry.mainfile)
          const perContent = buildElnJson(shared, entry, [entry.mainfile])
          addFile(dir, fileName, perContent)
        }
      }

      setSaveStatus('Saving metadata files...')
      const dirBatches = Array.from(filesByDir.entries())
      for (let i = 0; i < dirBatches.length; i++) {
        const [dir, batchFiles] = dirBatches[i]
        const isLast = i === dirBatches.length - 1
        await putBatchWithRetry(dir, batchFiles, isLast)
      }

      queryClient.invalidateQueries({
        queryKey: queryKeys.project.files(projectId),
      })
      showSnackbar(
        `Saved NMR metadata for ${entries.length} file${entries.length === 1 ? '' : 's'} and triggered reprocessing.`,
        {variant: 'success'},
      )
      onClose()
    } catch (err) {
      showSnackbar(`Failed to save NMR metadata: ${(err as Error).message}`, {
        variant: 'error',
      })
    } finally {
      setSaving(false)
      setSaveStatus(null)
    }
  }

  const firstEntry = useMemo(
    () => entries[0] || emptyPerEntry(''),
    [entries],
  )

  return (
    <Dialog open={open} onClose={onClose} maxWidth='lg' fullWidth>
      <DialogTitle sx={{display: 'flex', alignItems: 'center', gap: 1}}>
        <ScienceIcon color='primary' />
        <span>NMR Metadata &amp; License</span>
        {entries.length > 0 && (
          <Chip
            size='small'
            color='primary'
            variant='outlined'
            label={`${entries.length} .magres file${entries.length === 1 ? '' : 's'}`}
            sx={{ml: 'auto'}}
          />
        )}
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box sx={{display: 'flex', justifyContent: 'center', py: 5}}>
            <CircularProgress />
          </Box>
        ) : entries.length === 0 ? (
          <Alert severity='info'>
            No <code>.magres</code> files found in this project yet. Upload one
            or more <code>.magres</code> files first, then configure their
            metadata and license here.
          </Alert>
        ) : (
          <Box sx={{display: 'flex', flexDirection: 'column', gap: 2.5}}>
            {/* Part 1: Shared ("Apply to all") */}
            <Box>
              <Typography variant='subtitle1' sx={{fontWeight: 600, mb: 0.5}}>
                1. Shared Metadata (applies to all {entries.length} file
                {entries.length === 1 ? '' : 's'})
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{mb: 1.5}}>
                Formula, stoichiometry, and element ratios are computed
                automatically from your structures.
              </Typography>

              <Box sx={{mb: 2}}>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{display: 'block', mb: 0.75, fontWeight: 600}}
                >
                  Data License
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  value={shared.license}
                  onChange={(_, val: LicenseOption | null) => {
                    if (val) setShared((s) => ({...s, license: val}))
                  }}
                  size='small'
                  sx={{flexWrap: 'wrap'}}
                >
                  {LICENSE_OPTIONS.map((opt) => (
                    <ToggleButton
                      key={opt.value}
                      value={opt.value}
                      sx={{
                        textTransform: 'none',
                        px: 2,
                        py: 0.75,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                      }}
                    >
                      <Typography variant='body2' sx={{fontWeight: 600}}>
                        {opt.label}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {opt.hint}
                      </Typography>
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Box>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {xs: '1fr', md: '1fr 1fr 1.5fr'},
                  gap: 1.5,
                }}
              >
                <TextField
                  size='small'
                  label='Publication DOI'
                  placeholder='e.g. 10.1002/anie.201908914'
                  value={shared.doi}
                  onChange={(e) =>
                    setShared((s) => ({...s, doi: e.target.value}))
                  }
                />
                <TextField
                  size='small'
                  label="Author's ORCID ID"
                  placeholder='e.g. 0000-0002-3377-6759'
                  value={shared.orcid_id}
                  onChange={(e) =>
                    setShared((s) => ({...s, orcid_id: e.target.value}))
                  }
                />
                <TextField
                  size='small'
                  label="Author's Notes"
                  placeholder='Optional calculation or study notes'
                  value={shared.uploader_author_notes}
                  onChange={(e) =>
                    setShared((s) => ({
                      ...s,
                      uploader_author_notes: e.target.value,
                    }))
                  }
                />
              </Box>
            </Box>

            <Divider />

            {/* Part 2: Compound / Per-Entry Metadata */}
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1,
                  mb: 1.5,
                }}
              >
                <Typography variant='subtitle1' sx={{fontWeight: 600}}>
                  2. Compound Metadata
                </Typography>
                {entries.length > 1 && (
                  <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                    {!sameForAll && (
                      <Button
                        size='small'
                        variant='outlined'
                        onClick={copyFirstRowToAll}
                      >
                        Copy first row to all
                      </Button>
                    )}
                    <FormControlLabel
                      control={
                        <Switch
                          size='small'
                          checked={sameForAll}
                          onChange={(e) => setSameForAll(e.target.checked)}
                        />
                      }
                      label='Same compound for all files'
                    />
                  </Box>
                )}
              </Box>

              {sameForAll || entries.length === 1 ? (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {xs: '1fr', md: '1.5fr 0.8fr 1fr 1.2fr'},
                    gap: 1.5,
                  }}
                >
                  <TextField
                    size='small'
                    label='Chemical Name'
                    placeholder='e.g. L-Alanine, Curcumin Form I'
                    value={firstEntry.chemical_name}
                    onChange={(e) =>
                      updateEntry(0, {chemical_name: e.target.value})
                    }
                  />
                  <Select
                    size='small'
                    value={firstEntry.external_database_name}
                    onChange={(e) =>
                      updateEntry(0, {
                        external_database_name: e.target.value as ExtDbOption,
                      })
                    }
                  >
                    <MenuItem value='n/a'>External DB: None</MenuItem>
                    <MenuItem value='csd'>CSD</MenuItem>
                    <MenuItem value='icsd'>ICSD</MenuItem>
                    <MenuItem value='cod'>COD</MenuItem>
                    <MenuItem value='other'>Other</MenuItem>
                  </Select>
                  {firstEntry.external_database_name === 'other' && (
                    <TextField
                      size='small'
                      label='Other DB Name'
                      placeholder='lowercase'
                      value={firstEntry.external_database_name_other}
                      onChange={(e) =>
                        updateEntry(0, {
                          external_database_name_other: e.target.value,
                        })
                      }
                    />
                  )}
                  <TextField
                    size='small'
                    label='DB Reference Code'
                    placeholder='e.g. BINMEQ05'
                    value={firstEntry.external_database_reference_code}
                    onChange={(e) =>
                      updateEntry(0, {
                        external_database_reference_code: e.target.value,
                      })
                    }
                  />
                  <TextField
                    size='small'
                    label='Polymorph / Structural Notes'
                    placeholder='e.g. Form II, hydrate, 100 K'
                    value={firstEntry.structural_descriptor_notes}
                    onChange={(e) =>
                      updateEntry(0, {
                        structural_descriptor_notes: e.target.value,
                      })
                    }
                  />
                </Box>
              ) : (
                <TableContainer sx={{maxHeight: 340}}>
                  <Table size='small' stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell>File</TableCell>
                        <TableCell>Chemical Name</TableCell>
                        <TableCell>External DB</TableCell>
                        <TableCell>Ref Code</TableCell>
                        <TableCell>Polymorph / Structural Notes</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {entries.map((row, idx) => (
                        <TableRow key={row.mainfile}>
                          <TableCell sx={{fontFamily: 'monospace', fontSize: '0.8rem'}}>
                            {row.mainfile}
                            {row.formula && (
                              <Typography
                                variant='caption'
                                color='text.secondary'
                                display='block'
                              >
                                {row.formula}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <TextField
                              size='small'
                              fullWidth
                              placeholder='Chemical name'
                              value={row.chemical_name}
                              onChange={(e) =>
                                updateEntry(idx, {
                                  chemical_name: e.target.value,
                                })
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{display: 'flex', gap: 0.5}}>
                              <Select
                                size='small'
                                value={row.external_database_name}
                                onChange={(e) =>
                                  updateEntry(idx, {
                                    external_database_name: e.target
                                      .value as ExtDbOption,
                                  })
                                }
                                sx={{minWidth: 90}}
                              >
                                <MenuItem value='n/a'>None</MenuItem>
                                <MenuItem value='csd'>CSD</MenuItem>
                                <MenuItem value='icsd'>ICSD</MenuItem>
                                <MenuItem value='cod'>COD</MenuItem>
                                <MenuItem value='other'>Other</MenuItem>
                              </Select>
                              {row.external_database_name === 'other' && (
                                <TextField
                                  size='small'
                                  placeholder='db'
                                  sx={{width: 80}}
                                  value={row.external_database_name_other}
                                  onChange={(e) =>
                                    updateEntry(idx, {
                                      external_database_name_other:
                                        e.target.value,
                                    })
                                  }
                                />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <TextField
                              size='small'
                              fullWidth
                              placeholder='e.g. BINMEQ05'
                              value={row.external_database_reference_code}
                              onChange={(e) =>
                                updateEntry(idx, {
                                  external_database_reference_code:
                                    e.target.value,
                                })
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              size='small'
                              fullWidth
                              placeholder='Phase / notes'
                              value={row.structural_descriptor_notes}
                              onChange={(e) =>
                                updateEntry(idx, {
                                  structural_descriptor_notes: e.target.value,
                                })
                              }
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        {saveStatus && (
          <Typography variant='caption' color='text.secondary' sx={{mr: 'auto', ml: 1}}>
            {saveStatus}
          </Typography>
        )}
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleSave}
          disabled={loading || saving || entries.length === 0}
          startIcon={saving ? <CircularProgress size={16} /> : undefined}
        >
          {saving ? 'Saving & Applying...' : 'Save & Apply Metadata'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
