import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {GraphUserResponse, RestUserGroup} from '../../models/groupTypes'
import {UploadMemberRole} from '../../models/uploadTypes'
import AccessControl, {AccessControlProps} from './AccessControl'

const mockUsers: {role: UploadMemberRole; info: GraphUserResponse}[] = [
  {
    role: 'coauthor',
    info: {
      user_id: 'u1',
      name: 'user1',
      affiliation: 'affiliation1',
    },
  },
  {
    role: 'reviewer',
    info: {
      user_id: 'u2',
      name: 'user2',
      affiliation: 'affiliation2',
    },
  },
]

const mockGroups: {role: UploadMemberRole; info: RestUserGroup}[] = [
  {
    role: 'reviewer',
    info: {
      group_id: 'g1',
      group_name: 'group1',
      owner: 'u1',
    },
  },
  {
    role: 'coauthor',
    info: {
      group_id: 'g2',
      group_name: 'group2',
      owner: 'u2',
    },
  },
]

const setup = (props?: Partial<AccessControlProps>) => {
  const onUsersChanged = vi.fn()
  const onGroupsChanged = vi.fn()
  const onOwnerChanged = vi.fn()

  render(
    <AccessControl
      users={mockUsers}
      groups={mockGroups}
      onUsersChanged={onUsersChanged}
      onGroupsChanged={onGroupsChanged}
      {...props}
    />,
  )

  return {onUsersChanged, onGroupsChanged, onOwnerChanged}
}

describe('AccessControl Component', () => {
  it('renders correctly with default data', () => {
    setup()
    expect(screen.getByText('Collaborators')).toBeInTheDocument()
    expect(screen.getByText('user1')).toBeInTheDocument()
    expect(screen.getByText('user2')).toBeInTheDocument()
    expect(screen.getByText('group1')).toBeInTheDocument()
    expect(screen.getByText('group2')).toBeInTheDocument()
  })

  it('calls onUsersChanged when a user role is changed', () => {
    const {onUsersChanged} = setup()

    const roleSelect = screen.getAllByText(/coauthor/i)[0]
    fireEvent.mouseDown(roleSelect)
    fireEvent.click(screen.getByRole('option', {name: 'Reviewer'}))

    expect(onUsersChanged).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          role: 'reviewer',
          info: expect.objectContaining({user_id: 'u1'}),
        }),
        expect.objectContaining({
          role: 'reviewer',
          info: expect.objectContaining({user_id: 'u2'}),
        }),
      ]),
    )
  })

  it('calls onGroupsChanged when a group role is changed', () => {
    const {onGroupsChanged} = setup()

    const roleSelect = screen.getAllByText(/reviewer/i)[1]
    fireEvent.mouseDown(roleSelect)
    fireEvent.click(screen.getByRole('option', {name: 'Coauthor'}))

    expect(onGroupsChanged).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          role: 'coauthor',
          info: expect.objectContaining({group_id: 'g1'}),
        }),
        expect.objectContaining({
          role: 'coauthor',
          info: expect.objectContaining({group_id: 'g2'}),
        }),
      ]),
    )
  })

  it('removes a user on delete', () => {
    const {onUsersChanged} = setup()
    const deleteUserButton = screen.getByTestId('delete-user-u1')
    fireEvent.click(deleteUserButton)

    expect(onUsersChanged).toHaveBeenCalledWith([
      expect.objectContaining({
        role: 'reviewer',
        info: expect.objectContaining({user_id: 'u2'}),
      }),
    ])
  })

  it('removes a group on delete', () => {
    const {onGroupsChanged} = setup()
    const deleteGroupButton = screen.getByTestId('delete-group-g1')
    fireEvent.click(deleteGroupButton)

    expect(onGroupsChanged).toHaveBeenCalledWith([
      expect.objectContaining({
        role: 'coauthor',
        info: expect.objectContaining({group_id: 'g2'}),
      }),
    ])
  })

  it('renders empty state when no users or groups', () => {
    setup({users: [], groups: []})
    expect(
      screen.getByText('No collaborators have been added.'),
    ).toBeInTheDocument()
  })

  it('opens Add User dialog on button click', () => {
    setup()
    fireEvent.click(screen.getByRole('button', {name: /add user/i}))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('opens Add Group dialog on button click', () => {
    setup()
    fireEvent.click(screen.getByRole('button', {name: /add group/i}))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
