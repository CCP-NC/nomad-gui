import {vi} from 'vitest'

import {Api} from '../../api/ApiContext'
import {State, Tool} from '../../hooks/useNorthTools'

export const mockTools = {
  jupyter: {
    default_url: '/lab',
    path_prefix: 'lab/tree',
    with_path: true,
    file_extensions: ['ipynb'],
    mount_path: '/home/jovyan',
    name: 'jupyter',
    state: 'stopped',
    title: 'jupyter',
  } as unknown as Tool,
  vesta: {
    default_url: '/desktop',
    with_path: false,
    file_extensions: ['vesta', 'cif'],
    mount_path: '/home/jovyan',
    name: 'vesta',
    state: 'stopped',
    title: 'vesta',
  } as unknown as Tool,
  xps: {
    default_url: '/lab',
    path_prefix: 'lab/tree',
    with_path: true,
    file_extensions: ['h5', 'hdf5'],
    mount_path: '/home/jovyan',
    name: 'xps',
    state: 'stopped',
    title: 'xps',
  } as unknown as Tool,
} as Record<string, Tool>

export function northResponse(
  state: State,
  upload_mount_dir?: string,
  tool = 'jupyter',
) {
  return {
    tool,
    username: 'test',
    upload_mount_dir,
    upload_id_is_mounted: true,
    data: {
      default_url: '/lab',
      path_prefix: 'lab/tree',
      with_path: true,
      file_extensions: ['ipynb'],
      name: 'jupyter',
      state: state,
    },
  }
}

/**
 * Builds a mocked Api whose north endpoints resolve to {@link northResponse}.
 * `get` reports `initialState`, `post` reports a running tool mounted at
 * `upload_mount_dir` (omit it to launch a tool without an upload path).
 */
export function northApiMock(
  initialState: State,
  upload_mount_dir?: string,
  tool?: string,
): Api {
  return {
    get: vi
      .fn()
      .mockResolvedValue(northResponse(initialState, undefined, tool)),
    post: vi
      .fn()
      .mockResolvedValue(northResponse('running', upload_mount_dir, tool)),
    delete: vi
      .fn()
      .mockResolvedValue(northResponse('stopped', undefined, tool)),
  } as unknown as Api
}

export const mockWindowOpen = vi.fn()
Object.defineProperty(window, 'open', {
  value: mockWindowOpen,
  writable: true,
})
