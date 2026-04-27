import {QueryObserverPlaceholderResult} from '@tanstack/react-query'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {Api} from '../../api/ApiContext'
import useApi from '../../api/useApi'
import {NorthToolsProvider} from '../../hooks/NorthToolsProvider'
import {State, Tool} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'
import OpenInNorthButton from './OpenInNorthButton'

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

const defaultProps = {
  data: {},
  path: '',
  projectId: 'test-id',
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

  it('should be disabled when no tools are available', () => {
    mockUseTools.mockReturnValue({
      data: {},
    } as QueryObserverPlaceholderResult<Record<string, Tool>, Error>)
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
      </NorthToolsProvider>,
    )
    const buttons = screen.getAllByRole('button')
    buttons.forEach((button) => {
      expect(button).toBeDisabled()
    })
  })

  it('jupyter is the default tool for all ext', () => {
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()
  })

  it('should consider all ext in the folder', async () => {
    render(
      <NorthToolsProvider>
        <OpenInNorthButton
          {...defaultProps}
          data={{'system.vesta': {}, 'data.h5': {}}}
        />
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
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} data={{'system.vesta': {}}} />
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
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} data={{'system.abc': {}}} />
      </NorthToolsProvider>,
    )

    expect(screen.getByText('Open in jupyter')).toBeInTheDocument()
  })

  it('should consider the file ext', async () => {
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} data={{'system.cif': {}}} />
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
    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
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
    render(
      <NorthToolsProvider>
        <OpenInNorthButton
          {...defaultProps}
          path='folder/main.py'
          data={{m_is: 'File', path: 'main.py'}}
        />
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

    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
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

    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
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

    render(
      <NorthToolsProvider>
        <OpenInNorthButton {...defaultProps} />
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

    expect(() =>
      render(
        <NorthToolsProvider>
          <OpenInNorthButton {...defaultProps} />
        </NorthToolsProvider>,
      ),
    ).not.toThrow()
  })
})
