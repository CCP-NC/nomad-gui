import {QueryObserverPlaceholderResult} from '@tanstack/react-query'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {RouteData} from '../../components/routing/types'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {Api} from '../../hooks/ApiContext'
import {NorthToolsProvider} from '../../hooks/NorthToolsProvider'
import useApi from '../../hooks/useApi'
import {State, Tool} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'
import OpenInNorthButton from './OpenInNorthButton'

vi.mock('../../components/routing/useRoute', () => ({
  default: vi.fn(),
}))

vi.mock('../../components/routing/useRouteData', () => ({
  default: vi.fn(),
}))

vi.mock('../../hooks/useTools', () => ({
  useTools: vi.fn(),
}))

vi.mock('../../hooks/useApi', () => ({
  default: vi.fn(() => ({
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  })),
}))

const projectId = 'test-id'
const mockUseRoute = vi.mocked(useRoute)
const mockUseRouteData = vi.mocked(useRouteData)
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

function northResponse(state: State, upload_mount_dir?: string) {
  return {
    tool: 'jupyter',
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

function initApi(initialState: State) {
  mockedUseApi.mockReturnValue({
    get: vi.fn().mockResolvedValue(northResponse(initialState)),
    post: vi
      .fn()
      .mockResolvedValue(northResponse('running', `uploads/${projectId}`)),
    delete: vi.fn().mockResolvedValue(northResponse('stopped')),
  } as unknown as Api)
}

function initRouteData(
  directory: string[] | undefined = undefined,
  file: string | undefined = undefined,
) {
  mockUseRouteData.mockImplementation((route) => {
    if (route !== undefined) {
      return {upload_id: projectId}
    }
    let response: {[key: string]: unknown} = {}
    if (directory?.length != undefined && directory.length > 0) {
      response = {m_is: 'Directory'}
      directory?.forEach((file) => {
        response[file] = {
          path: file,
          m_is: 'File',
        }
      })
    }
    if (file) {
      response = {m_is: 'File', path: file.split('/').pop()}
    }
    return response
  })
  if (file) {
    mockUseRoute.mockReturnValue({rawFileUrl: `raw/${file}`} as RouteData)
  } else {
    mockUseRoute.mockReturnValue({rawFileUrl: 'raw/'} as RouteData)
  }
}

describe('OpenInNorthButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseTools.mockReturnValue({
      data: mockTools,
    } as QueryObserverPlaceholderResult<Record<string, Tool>, Error>)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('should not render when no tools are available', () => {
    mockUseTools.mockReturnValue({
      data: {},
    } as QueryObserverPlaceholderResult<Record<string, Tool>, Error>)
    initRouteData([])
    const {container} = render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )
    expect(container.firstChild).toBeNull()
  })

  it('jupyter is the default tool for all ext', () => {
    initRouteData([])
    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()
  })

  it('should consider all ext in the folder', async () => {
    initRouteData(['system.vesta', 'data.h5'])
    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in vesta')).toBeInTheDocument()

    const buttons = screen.getAllByRole('button')
    const dropdownButton = buttons[1]
    await userEvent.click(dropdownButton)

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()
    expect(screen.getByText('Open in xps')).toBeInTheDocument()
  })

  it('should not show not related tools', async () => {
    initRouteData(['system.vesta'])
    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in vesta')).toBeInTheDocument()

    const buttons = screen.getAllByRole('button')
    const dropdownButton = buttons[1]
    await userEvent.click(dropdownButton)

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()
    expect(screen.queryByText('Open in xps')).not.toBeInTheDocument()
  })

  it('default tool for all files', async () => {
    initRouteData(undefined, 'system.abc')
    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()
  })

  it('should consider the file ext', async () => {
    initRouteData(undefined, 'system.cif')
    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in vesta')).toBeInTheDocument()

    const buttons = screen.getAllByRole('button')
    const dropdownButton = buttons[1]
    await userEvent.click(dropdownButton)

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()
    expect(screen.queryByText('Open in xps')).not.toBeInTheDocument()
  })

  it('should launch if stopped', async () => {
    initApi('stopped')
    initRouteData([])
    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()

    const buttons = screen.getAllByRole('button')
    const launchButton = buttons[0]
    await userEvent.click(launchButton)
    expect(mockWindowOpen).toHaveBeenCalledWith(
      'https://north-base.com/user/test/jupyter/lab/tree/uploads/test-id',
      'jupyter',
    )
  })

  it('should launch in file path', async () => {
    initApi('stopped')
    initRouteData(undefined, 'folder/main.py')
    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()

    const buttons = screen.getAllByRole('button')
    const launchButton = buttons[0]
    await userEvent.click(launchButton)
    expect(mockWindowOpen).toHaveBeenCalledWith(
      'https://north-base.com/user/test/jupyter/lab/tree/uploads/test-id' +
        '?file-browser-path=/uploads/test-id/folder/main.py',
      'jupyter',
    )
  })

  it('should show dialog when tool is already running', async () => {
    initApi('running')
    initRouteData([])

    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    const buttons = screen.getAllByRole('button')
    const launchButton = buttons[0]
    await userEvent.click(launchButton)

    await waitFor(() => {
      expect(screen.getByText('Tool Status')).toBeInTheDocument()
      expect(
        screen.getByText(
          'The tool is already running. Stopping it will delete any unsaved data.',
        ),
      ).toBeInTheDocument()
    })
  })

  it('should show stop-only dialog when project is not mounted', async () => {
    mockedUseApi.mockReturnValue({
      get: vi.fn().mockResolvedValue({
        ...northResponse('running'),
        upload_id_is_mounted: false,
      }),
      post: vi
        .fn()
        .mockResolvedValue(northResponse('running', `uploads/${projectId}`)),
      delete: vi.fn().mockResolvedValue(northResponse('stopped')),
    } as unknown as Api)

    initRouteData([])

    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    const buttons = screen.getAllByRole('button')
    const launchButton = buttons[0]
    await userEvent.click(launchButton)

    await waitFor(() => {
      expect(screen.getByText('Tool Status')).toBeInTheDocument()
      expect(
        screen.getByText(/The project test-id is not mounted/),
      ).toBeInTheDocument()
      expect(screen.getByText(/Stop jupyter/)).toBeInTheDocument()
      expect(screen.queryByText(/Open jupyter/)).not.toBeInTheDocument()
    })
  })

  it('should stop tool when stop button is clicked', async () => {
    initApi('running')
    initRouteData([])

    render(
      <NorthToolsProvider>
        <OpenInNorthButton />
      </NorthToolsProvider>,
    )

    const buttons = screen.getAllByRole('button')
    const launchButton = buttons[0]
    await userEvent.click(launchButton)

    await waitFor(() => {
      expect(screen.getByText('Tool Status')).toBeInTheDocument()
    })

    const stopButton = screen.getByText(/Stop jupyter/)
    await userEvent.click(stopButton)

    await waitFor(() => {
      expect(mockedUseApi()?.delete).toHaveBeenCalled()
    })
  })

  it('should handle API errors gracefully', async () => {
    mockedUseApi.mockReturnValue({
      get: vi.fn().mockRejectedValue(new Error('API Error')),
      post: vi
        .fn()
        .mockResolvedValue(northResponse('running', `uploads/${projectId}`)),
      delete: vi.fn().mockResolvedValue(northResponse('stopped')),
    } as unknown as Api)

    initRouteData([])

    expect(() =>
      render(
        <NorthToolsProvider>
          <OpenInNorthButton />
        </NorthToolsProvider>,
      ),
    ).not.toThrow()
  })
})
