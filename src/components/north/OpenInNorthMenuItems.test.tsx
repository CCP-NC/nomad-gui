import {QueryObserverPlaceholderResult} from '@tanstack/react-query'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {Api} from '../../api/ApiContext'
import useApi from '../../api/useApi'
import {NorthToolsProvider} from '../../hooks/NorthToolsProvider'
import {State, Tool} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'
import OpenInNorthMenuItems from './OpenInNorthMenuItems'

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

const renderMenuItems = (
  overrides?: Partial<{
    data: Record<string, unknown>
    path: string
    disabled: boolean
  }>,
) => {
  const openConfirmDialog = vi.fn()
  const utils = render(
    <NorthToolsProvider>
      <OpenInNorthMenuItems
        data={overrides?.data ?? {}}
        path={overrides?.path ?? ''}
        projectId={projectId}
        openConfirmDialog={openConfirmDialog}
        disabled={overrides?.disabled}
      />
    </NorthToolsProvider>,
  )
  return {...utils, openConfirmDialog}
}

beforeEach(() => {
  vi.clearAllMocks()
  mockUseTools.mockReturnValue({
    data: mockTools,
  } as QueryObserverPlaceholderResult<Record<string, Tool>, Error>)
})

describe('OpenInNorthMenuItems', () => {
  it('renders nothing when no tools are available', () => {
    mockUseTools.mockReturnValue({
      data: {},
    } as QueryObserverPlaceholderResult<Record<string, Tool>, Error>)
    const {container} = renderMenuItems()
    expect(container).toBeEmptyDOMElement()
  })

  it('renders the section header and a MenuItem for each available tool', () => {
    renderMenuItems({data: {'system.vesta': {}}})

    // jupyter is the catch-all default; vesta matches the .vesta extension
    expect(screen.getByRole('menuitem', {name: /vesta/i})).toBeInTheDocument()
    expect(screen.getByRole('menuitem', {name: /jupyter/i})).toBeInTheDocument()
  })

  it('disables MenuItems when disabled prop is true', () => {
    renderMenuItems({disabled: true})

    const items = screen.getAllByRole('menuitem')
    expect(items.length).toBeGreaterThan(0)
    items.forEach((item) => {
      expect(item).toHaveAttribute('aria-disabled', 'true')
    })
  })

  it('launches the tool when MenuItem is clicked and tool is stopped', async () => {
    initApi('stopped')
    renderMenuItems()

    await userEvent.click(screen.getByRole('menuitem', {name: /jupyter/i}))

    await waitFor(() => {
      expect(mockWindowOpen).toHaveBeenCalledWith(
        'https://north-base.com/user/test/jupyter/lab/tree/uploads/test-id',
        'jupyter',
      )
    })
  })

  it('calls openConfirmDialog when tool is already running', async () => {
    initApi('running')
    const {openConfirmDialog} = renderMenuItems()

    await userEvent.click(screen.getByRole('menuitem', {name: /jupyter/i}))

    await waitFor(() => {
      expect(openConfirmDialog).toHaveBeenCalledWith(
        expect.objectContaining({
          toolName: 'jupyter',
          showStopOnly: false,
          message: expect.stringContaining('already running'),
        }),
      )
    })
  })

  it('calls openConfirmDialog with showStopOnly when project is not mounted', async () => {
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
    const {openConfirmDialog} = renderMenuItems()

    await userEvent.click(screen.getByRole('menuitem', {name: /jupyter/i}))

    await waitFor(() => {
      expect(openConfirmDialog).toHaveBeenCalledWith(
        expect.objectContaining({
          toolName: 'jupyter',
          showStopOnly: true,
          message: expect.stringContaining('not mounted'),
        }),
      )
    })
  })
})
