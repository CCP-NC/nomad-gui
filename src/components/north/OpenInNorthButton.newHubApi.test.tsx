import {QueryObserverPlaceholderResult} from '@tanstack/react-query'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {Api} from '../../api/ApiContext'
import useApi from '../../api/useApi'
import {NorthToolsProvider} from '../../hooks/NorthToolsProvider'
import {State, Tool} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'
import OpenInNorthButton from './OpenInNorthButton'

// Enable the new NORTH hub API (see nomad-FAIR!2881). `enableNewHubApi` is read
// from the config at module load, so the flag must be set through the config
// mock rather than mutated at runtime.
vi.mock('../../config', () => ({
  default: {
    north: {enabled: true, enable_new_hub_api: true},
    ui: {north_base: 'https://north-base.com'},
  },
}))

vi.mock('../../hooks/useTools', () => ({
  useTools: vi.fn(),
}))

vi.mock('../../api/useApi', () => ({
  default: vi.fn(() => ({
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  })),
}))

const projectId = 'test-id'
const mockUseTools = vi.mocked(useTools)
const mockedUseApi = vi.mocked(useApi)
const mockWindowOpen = vi.fn()
Object.defineProperty(window, 'open', {
  value: mockWindowOpen,
  writable: true,
})

const mockTools = {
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
} as Record<string, Tool>

// Response shape of the new hub API's `GET north/servers/{name}`.
function serverResponse(state: State, mounted = false) {
  return {
    state,
    upload_ids: mounted ? {[projectId]: 'uploads/test-id'} : {},
  }
}

let api: {get: ReturnType<typeof vi.fn>; post: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn>}

function initApi(getResp: object) {
  api = {
    get: vi.fn().mockResolvedValue(getResp),
    post: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
  }
  mockedUseApi.mockReturnValue(api as unknown as Api)
}

const defaultProps = {
  data: {},
  path: '',
  projectId,
}

describe('OpenInNorthButton (new hub API)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    initApi(serverResponse('stopped'))
    mockUseTools.mockReturnValue({
      data: mockTools,
    } as QueryObserverPlaceholderResult<Record<string, Tool>, Error>)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('launches via the new servers endpoints and opens the user-redirect URL', async () => {
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
      </NorthToolsProvider>,
    )

    await userEvent.click(screen.getAllByRole('button')[0])

    expect(api.get).toHaveBeenCalledWith('north/servers/jupyter')
    expect(api.post).toHaveBeenCalledWith('north/servers/jupyter')
    expect(mockWindowOpen).toHaveBeenCalledWith(
      'https://north-base.com/user-redirect/jupyter',
      'jupyter',
    )
  })

  it('launches with upload_id and path query parameters for a file', async () => {
    render(
      <NorthToolsProvider>
        <OpenInNorthButton
          {...defaultProps}
          path='folder/main.py'
          data={{m_is: 'File', path: 'main.py'}}
        />
      </NorthToolsProvider>,
    )

    await userEvent.click(screen.getAllByRole('button')[0])

    expect(mockWindowOpen).toHaveBeenCalledWith(
      'https://north-base.com/user-redirect/jupyter' +
        '?upload_id=test-id&path=folder%2Fmain.py',
      'jupyter',
    )
  })

  it('shows the "already running" dialog when the server is up and the upload is mounted', async () => {
    initApi(serverResponse('running', true))
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
      </NorthToolsProvider>,
    )

    await userEvent.click(screen.getAllByRole('button')[0])

    await waitFor(() => {
      expect(
        screen.getByText(
          'The tool is already running. Stopping it will delete any unsaved data.',
        ),
      ).toBeInTheDocument()
    })
    // A running upload was NOT (re)launched.
    expect(api.post).not.toHaveBeenCalled()
  })

  it('shows the stop-only dialog when the upload is not mounted (upload_id absent from upload_ids)', async () => {
    initApi(serverResponse('running', false))
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
      </NorthToolsProvider>,
    )

    await userEvent.click(screen.getAllByRole('button')[0])

    await waitFor(() => {
      expect(
        screen.getByText(/The project test-id is not mounted/),
      ).toBeInTheDocument()
      expect(screen.getByText(/Stop jupyter/)).toBeInTheDocument()
      expect(screen.queryByText(/Open jupyter/)).not.toBeInTheDocument()
    })
  })

  it('stops a running tool via the new servers endpoint', async () => {
    initApi(serverResponse('running', true))
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
      </NorthToolsProvider>,
    )

    await userEvent.click(screen.getAllByRole('button')[0])
    await waitFor(() => screen.getByText('Tool Status'))
    await userEvent.click(screen.getByText(/Stop jupyter/))

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('north/servers/jupyter')
    })
  })

  it('opens an already-running tool via the user-redirect URL with upload_id and path', async () => {
    initApi(serverResponse('running', true))
    render(
      <NorthToolsProvider>
        <OpenInNorthButton
          {...defaultProps}
          path='folder/main.py'
          data={{m_is: 'File', path: 'main.py'}}
        />
      </NorthToolsProvider>,
    )

    await userEvent.click(screen.getAllByRole('button')[0])
    await waitFor(() => screen.getByText(/Open jupyter/))
    await userEvent.click(screen.getByText(/Open jupyter/))

    expect(mockWindowOpen).toHaveBeenCalledWith(
      'https://north-base.com/user-redirect/jupyter' +
        '?upload_id=test-id&path=folder%2Fmain.py',
      'jupyter',
    )
  })
})
