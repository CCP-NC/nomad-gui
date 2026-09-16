import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {useLiftProjectEmbargo, usePublishProject} from '../../api/mutations'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import PublishProjectCard from './PublishProject'

vi.mock('../../api/mutations')
const mockPublish = vi.fn()
const mockLiftEmbargo = vi.fn()
const mockShowSnackbar = vi.fn()
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: mockShowSnackbar}),
}))

const mockUnpublishedProject: ProjectResponse = {
  upload_id: 'projectId',
  published: false,
  process_running: false,
  process_status: 'SUCCESS',
}

const mockEmbargoedProject: ProjectResponse = {
  upload_id: 'projectId',
  published: true,
  with_embargo: true,
  embargo_length: 12,
  publish_time: '2026-01-01T00:00:00',
  process_running: false,
  process_status: 'SUCCESS',
}

type MutationState = {
  isPending?: boolean
  isSuccess?: boolean
  error?: Error | null
}

const mockMutation = (mutate: () => void, state: MutationState = {}) =>
  ({
    mutate,
    reset: vi.fn(),
    isPending: false,
    isSuccess: false,
    error: null,
    ...state,
  }) as never

const mockPublishState = (state: MutationState) =>
  vi.mocked(usePublishProject).mockReturnValue(mockMutation(mockPublish, state))

const mockLiftEmbargoState = (state: MutationState) =>
  vi
    .mocked(useLiftProjectEmbargo)
    .mockReturnValue(mockMutation(mockLiftEmbargo, state))

const renderCard = (project: ProjectResponse) => {
  const user = userEvent.setup()
  const view = render(
    <PublishProjectCard project={project} isVisibleForAll={false} />,
  )
  const rerenderCard = (updatedProject: ProjectResponse) =>
    view.rerender(
      <PublishProjectCard project={updatedProject} isVisibleForAll={false} />,
    )
  return {user, rerenderCard}
}

const openDialog = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  await user.click(screen.getByRole('button', {name}))
  return screen.getByRole('dialog')
}

describe('PublishProjectCard', () => {
  beforeEach(() => {
    mockPublishState({})
    mockLiftEmbargoState({})
  })

  describe('publishing', () => {
    it('publishes on confirm', async () => {
      const {user} = renderCard(mockUnpublishedProject)
      const dialog = await openDialog(user, 'Publish')

      await user.click(within(dialog).getByRole('button', {name: 'Publish'}))
      expect(mockPublish).toHaveBeenCalledExactlyOnceWith({
        projectId: 'projectId',
        embargoLength: 0,
      })
    })

    it('shows progress while the request is pending', async () => {
      const {user, rerenderCard} = renderCard(mockUnpublishedProject)
      const dialog = await openDialog(user, 'Publish')

      mockPublishState({isPending: true})
      rerenderCard(mockUnpublishedProject)
      expect(within(dialog).getByRole('progressbar')).toBeInTheDocument()
      expect(
        within(dialog).getByRole('button', {name: 'Cancel'}),
      ).toBeDisabled()
      expect(
        within(dialog).getByRole('button', {name: 'Publish'}),
      ).toBeDisabled()
    })

    it('shows progress while the publish process is running', async () => {
      const {user, rerenderCard} = renderCard(mockUnpublishedProject)
      const dialog = await openDialog(user, 'Publish')

      mockPublishState({isSuccess: true})
      rerenderCard({
        ...mockUnpublishedProject,
        process_running: true,
        process_status: 'PENDING',
      })
      expect(within(dialog).getByRole('progressbar')).toBeInTheDocument()
      expect(
        within(dialog).getByRole('button', {name: 'Cancel'}),
      ).toBeDisabled()
      expect(mockShowSnackbar).not.toHaveBeenCalled()
    })

    it('shows the request error', async () => {
      const {user, rerenderCard} = renderCard(mockUnpublishedProject)
      const dialog = await openDialog(user, 'Publish')

      mockPublishState({error: new Error('Request failed')})
      rerenderCard(mockUnpublishedProject)
      expect(within(dialog).getByText('Request failed')).toBeInTheDocument()
      expect(within(dialog).queryByRole('progressbar')).not.toBeInTheDocument()
    })

    it('shows the process error', async () => {
      const {user, rerenderCard} = renderCard(mockUnpublishedProject)
      const dialog = await openDialog(user, 'Publish')

      mockPublishState({isSuccess: true})
      rerenderCard({
        ...mockUnpublishedProject,
        process_status: 'FAILURE',
        last_status_message: 'Publishing failed',
      })
      expect(within(dialog).getByText('Publishing failed')).toBeInTheDocument()
    })

    it('does not show a process error from before publishing', async () => {
      const {user} = renderCard({
        ...mockUnpublishedProject,
        process_status: 'FAILURE',
        last_status_message: 'Processing failed',
      })
      const dialog = await openDialog(user, 'Publish')

      expect(
        within(dialog).queryByText('Processing failed'),
      ).not.toBeInTheDocument()
    })

    it('closes the dialog once published', async () => {
      const {user, rerenderCard} = renderCard(mockUnpublishedProject)
      const dialog = await openDialog(user, 'Publish')

      mockPublishState({isSuccess: true})
      rerenderCard({...mockUnpublishedProject, published: true})
      expect(within(dialog).getByRole('progressbar')).toBeInTheDocument()
      expect(mockShowSnackbar).toHaveBeenCalledExactlyOnceWith(
        'Project published successfully.',
        {variant: 'success'},
      )
      await waitFor(() => expect(dialog).not.toBeInTheDocument())
      expect(
        screen.getByText('This project has been published.'),
      ).toBeInTheDocument()
    })
  })

  describe('lifting embargo', () => {
    it('lifts the embargo on confirm', async () => {
      const {user} = renderCard(mockEmbargoedProject)
      const dialog = await openDialog(user, 'Lift Embargo')

      await user.click(
        within(dialog).getByRole('button', {name: 'Lift Embargo'}),
      )
      expect(mockLiftEmbargo).toHaveBeenCalledExactlyOnceWith({
        projectId: 'projectId',
      })
    })

    it('shows progress while the process is running', async () => {
      const {user, rerenderCard} = renderCard(mockEmbargoedProject)
      const dialog = await openDialog(user, 'Lift Embargo')

      mockLiftEmbargoState({isSuccess: true})
      rerenderCard({...mockEmbargoedProject, process_running: true})
      expect(within(dialog).getByRole('progressbar')).toBeInTheDocument()
      expect(
        within(dialog).getByRole('button', {name: 'Lift Embargo'}),
      ).toBeDisabled()
      expect(mockShowSnackbar).not.toHaveBeenCalled()
    })

    it('shows the process error', async () => {
      const {user, rerenderCard} = renderCard(mockEmbargoedProject)
      const dialog = await openDialog(user, 'Lift Embargo')

      mockLiftEmbargoState({isSuccess: true})
      rerenderCard({
        ...mockEmbargoedProject,
        process_status: 'FAILURE',
        last_status_message: 'Edit failed',
      })
      expect(within(dialog).getByText('Edit failed')).toBeInTheDocument()
    })

    it('closes the dialog once the embargo is lifted', async () => {
      const {user, rerenderCard} = renderCard(mockEmbargoedProject)
      const dialog = await openDialog(user, 'Lift Embargo')

      mockLiftEmbargoState({isSuccess: true})
      rerenderCard({
        ...mockEmbargoedProject,
        with_embargo: false,
        embargo_length: 0,
      })
      expect(within(dialog).getByRole('progressbar')).toBeInTheDocument()
      expect(mockShowSnackbar).toHaveBeenCalledExactlyOnceWith(
        'Embargo lifted successfully.',
        {variant: 'success'},
      )
      await waitFor(() => expect(dialog).not.toBeInTheDocument())
      expect(
        screen.queryByRole('button', {name: 'Lift Embargo'}),
      ).not.toBeInTheDocument()
    })
  })
})
