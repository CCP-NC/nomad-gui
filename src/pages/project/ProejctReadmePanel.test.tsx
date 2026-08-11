import userEvent from '@testing-library/user-event'
import {afterEach, beforeEach, vi} from 'vitest'

import {render, screen} from '../../utils/test.helper'
import ProejctReadmePanel from './ProejctReadmePanel'

const {getMock} = vi.hoisted(() => ({getMock: vi.fn()}))

vi.mock('../../api/useApi', () => ({
  default: () => ({get: getMock}),
}))

describe('ProejctReadmePanel', () => {
  beforeEach(() => getMock.mockReset())
  afterEach(() => vi.restoreAllMocks())

  it('asks users to upload a README when one is not available', () => {
    render(<ProejctReadmePanel hasReadme={false} projectId='project-1' />)

    expect(
      screen.getByText(
        'You can add a readme by uploading a README.md file to the project',
      ),
    ).toBeInTheDocument()
  })

  it('only shows the toggle when the README is very long', async () => {
    getMock.mockResolvedValue(
      `# README contents\n${Array.from(
        {length: 20},
        (_, index) => `Long README line ${index + 1}.`,
      ).join('\n')}`,
    )

    render(<ProejctReadmePanel hasReadme projectId='project-1' />)
    expect(
      await screen.findByRole('heading', {name: 'README contents'}),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Show less'})).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Show less'}))
    expect(screen.getByRole('button', {name: 'Show more'})).toBeInTheDocument()
  })

  it('does not show the toggle for a short README', async () => {
    getMock.mockResolvedValue('# README contents')

    render(<ProejctReadmePanel hasReadme projectId='project-1' />)
    await screen.findByRole('heading', {name: 'README contents'})

    expect(
      screen.queryByRole('button', {name: 'Show more'}),
    ).not.toBeInTheDocument()
  })
})
