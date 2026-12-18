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
import type {Api} from '../../../api/ApiContext'
import {encodeURIPath} from '../../routing/utils'

const MAGRESVIEW_URL_STORAGE_KEY = 'ccpnc.magresview.url'
const HANDSHAKE_TIMEOUT_MS = 30_000
const SUPPORTED_EXTENSIONS = new Set(['magres', 'cif', 'cell', 'xyz', 'extxyz'])

export function getMagresViewExtension(mainfile: string | undefined): string | null {
  if (!mainfile) return null
  const ext = mainfile.split('.').pop()?.toLowerCase()
  if (!ext || !SUPPORTED_EXTENSIONS.has(ext)) return null
  return ext
}

export function resolveMagresViewUrl(): string {
  const envOverride = (
    window as unknown as {nomadEnv?: {MAGRESVIEW_URL?: string}}
  ).nomadEnv?.MAGRESVIEW_URL
  if (envOverride && typeof envOverride === 'string' && envOverride.trim()) {
    return new URL(envOverride.trim(), window.location.origin).href
  }
  try {
    const stored = window.localStorage.getItem(MAGRESVIEW_URL_STORAGE_KEY)
    if (stored && stored.trim()) {
      return new URL(stored.trim(), window.location.origin).href
    }
  } catch {
    // Ignore storage errors
  }
  return new URL('/magresview/', window.location.origin).href
}

export type OpenInMagresViewOptions = {
  api: Api
  uploadId: string
  mainfile: string
  modelName?: string
  targetUrl?: string
}

/**
 * Open a NOMAD entry's structure/NMR file in MagresView 2 using the
 * `MAGRESVIEW_READY` -> `MAGRESVIEW_LOAD` postMessage handshake.
 *
 * Because the file is fetched through NOMAD's authenticated API client and
 * transferred via postMessage, this works identically for public, unpublished,
 * and embargoed entries without exposing bearer tokens in URLs.
 */
export async function openEntryInMagresView({
  api,
  uploadId,
  mainfile,
  modelName,
  targetUrl,
}: OpenInMagresViewOptions): Promise<void> {
  const extension = getMagresViewExtension(mainfile)
  if (!extension) {
    throw new Error(
      `Unsupported file format for MagresView 2: "${mainfile}".`,
    )
  }

  const resolvedUrl = targetUrl || resolveMagresViewUrl()
  const targetOrigin = new URL(resolvedUrl).origin

  // Open synchronously inside the click handler so popup blockers allow it.
  const popup = window.open(resolvedUrl, '_blank')
  if (!popup) {
    throw new Error(
      'Pop-up window was blocked by your browser. Please allow pop-ups for this site and try again.',
    )
  }

  const fileName = mainfile.split('/').pop() || mainfile
  const resolvedName =
    modelName || fileName.replace(/\.[^.]+$/, '') || 'nomad_entry'

  // Start waiting for MAGRESVIEW_READY immediately (before fetch completes) so
  // we never miss a fast handshake from a cached self-hosted /magresview/ page.
  let readyResolve: (() => void) | null = null
  let readyReject: ((err: Error) => void) | null = null
  const readyPromise = new Promise<void>((resolve, reject) => {
    readyResolve = resolve
    readyReject = reject
  })

  const onMessage = (event: MessageEvent) => {
    if (event.source !== popup) return
    if (event.origin !== targetOrigin) return
    const data = event.data as {type?: unknown} | null
    if (data && typeof data === 'object' && data.type === 'MAGRESVIEW_READY') {
      readyResolve?.()
    }
  }
  window.addEventListener('message', onMessage)

  const timer = window.setTimeout(() => {
    readyReject?.(
      new Error(
        `MagresView 2 at ${resolvedUrl} did not respond in time. Ensure the self-hosted /magresview/ service is running.`,
      ),
    )
  }, HANDSHAKE_TIMEOUT_MS)

  const closedPoll = window.setInterval(() => {
    if (popup.closed) {
      readyReject?.(new Error('MagresView 2 window was closed before loading finished.'))
    }
  }, 400)

  try {
    const rawPath = `uploads/${uploadId}/raw/${encodeURIPath(mainfile)}`
    const fetchPromise = api.stream(rawPath).then(async (response) => {
      if (!response.ok) {
        throw new Error(
          `Could not fetch "${fileName}" from NOMAD (HTTP ${response.status}).`,
        )
      }
      return await response.text()
    })

    const [text] = await Promise.all([fetchPromise, readyPromise])
    if (popup.closed) {
      throw new Error('MagresView 2 window was closed before loading finished.')
    }

    popup.postMessage(
      {
        type: 'MAGRESVIEW_LOAD',
        text,
        name: resolvedName,
        extension,
      },
      targetOrigin,
    )
  } catch (error) {
    if (!popup.closed) {
      // Leave popup open if handshake timed out so user can see what loaded there,
      // but propagate the error to the calling UI.
    }
    throw error
  } finally {
    window.removeEventListener('message', onMessage)
    window.clearTimeout(timer)
    window.clearInterval(closedPoll)
  }
}
