import userEvent from '@testing-library/user-event'
import {afterEach, beforeEach, vi} from 'vitest'

import {ApiError} from '../../api/ApiProvider'
import {render, screen} from '../../utils/test.helper'
import ProjectReadmePanel from './ProjectReadmePanel'

const {getMock} = vi.hoisted(() => ({getMock: vi.fn()}))

vi.mock('../../api/useApi', () => ({
  default: () => ({get: getMock}),
}))

describe('ProjectReadmePanel', () => {
  beforeEach(() => getMock.mockReset())
  afterEach(() => vi.restoreAllMocks())

  it('shows a read-only message when the project has no README', async () => {
    getMock.mockImplementation(async (url?: string) => {
      if (url?.endsWith('/README.md')) throw new ApiError('Not found', 404)
    })

    render(<ProjectReadmePanel projectId='project-1' canWrite={false} />)

    expect(
      await screen.findByText('Project does not contain a README.md file.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(
        'You can add a readme by uploading a README.md file to the project',
      ),
    ).not.toBeInTheDocument()
  })

  it('shows an available README when the project is read-only', async () => {
    getMock.mockResolvedValue('# README contents')

    render(<ProjectReadmePanel projectId='project-1' canWrite={false} />)

    expect(
      await screen.findByRole('heading', {name: 'README contents'}),
    ).toBeInTheDocument()
  })

  it('asks users to upload a README when one is not available', async () => {
    getMock.mockImplementation(async (url?: string) => {
      if (url?.endsWith('/README.md')) throw new ApiError('Not found', 404)
    })

    render(<ProjectReadmePanel projectId='project-1' canWrite />)

    expect(
      await screen.findByText(
        'You can add a readme by uploading a README.md file to the project',
      ),
    ).toBeInTheDocument()
  })

  it('shows the error when the README cannot be loaded', async () => {
    getMock.mockImplementation(async (url?: string) => {
      if (url?.endsWith('/README.md'))
        throw new ApiError('Internal server error', 500)
    })

    render(<ProjectReadmePanel projectId='project-1' canWrite />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Internal server error',
    )
    expect(
      screen.queryByText(
        'You can add a readme by uploading a README.md file to the project',
      ),
    ).not.toBeInTheDocument()
  })

  it('only shows the toggle when the README is very long', async () => {
    getMock.mockResolvedValue(
      `# README contents\n${Array.from(
        {length: 20},
        (_, index) => `Long README line ${index + 1}.`,
      ).join('\n')}`,
    )

    render(<ProjectReadmePanel projectId='project-1' canWrite />)
    expect(
      await screen.findByRole('heading', {name: 'README contents'}),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Show less'})).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Show less'}))
    expect(screen.getByRole('button', {name: 'Show more'})).toBeInTheDocument()
  })

  it('does not show the toggle for a short README', async () => {
    getMock.mockResolvedValue('# README contents')

    render(<ProjectReadmePanel projectId='project-1' canWrite />)
    await screen.findByRole('heading', {name: 'README contents'})

    expect(
      screen.queryByRole('button', {name: 'Show more'}),
    ).not.toBeInTheDocument()
  })
})
