import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {ENV} from '../../utils/env'
import ProjectFilesDownload from './ProjectFilesDownload'

const {refreshBrowserAuth, showError, assign} = vi.hoisted(() => ({
  refreshBrowserAuth: vi.fn(),
  showError: vi.fn(),
  assign: vi.fn(),
}))

vi.mock('../../utils/authCookie', () => ({refreshBrowserAuth}))
vi.mock('../../hooks/useAuth', () => ({default: () => ({})}))
vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError}),
}))
vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({projectId: 'test-project'}),
}))

describe('ProjectFilesDownload', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('location', {assign})
  })
  afterEach(() => vi.unstubAllGlobals())

  it('downloads when browser authentication is ready', async () => {
    refreshBrowserAuth.mockResolvedValue(true)
    render(<ProjectFilesDownload path='file.txt' type='File' />)

    fireEvent.click(screen.getByRole('button'))

    await waitFor(() => {
      expect(assign).toHaveBeenCalledWith(
        `${ENV.API_URL}/uploads/test-project/raw/file.txt?compress=false`,
      )
    })
    expect(showError).not.toHaveBeenCalled()
  })

  it.each(['false', 'rejection'])('blocks download on %s', async (failure) => {
    if (failure === 'false') {
      refreshBrowserAuth.mockResolvedValue(false)
    } else {
      refreshBrowserAuth.mockRejectedValue(new Error('Network unavailable'))
    }
    render(<ProjectFilesDownload path='file.txt' type='File' />)

    fireEvent.click(screen.getByRole('button'))

    await waitFor(() => {
      expect(showError).toHaveBeenCalledWith(
        'Could not renew your session. Check your connection and retry. If the problem persists, sign out and sign in again.',
      )
    })
    expect(assign).not.toHaveBeenCalled()
  })
})
