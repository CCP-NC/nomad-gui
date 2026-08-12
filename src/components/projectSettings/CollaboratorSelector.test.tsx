import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {GraphUserResponse, RestUserGroup} from '../../models/groupTypes'
import CollaboratorSelector, {
  SelectedCollaborator,
  SelectedGroup,
} from './CollaboratorSelector'

const user: GraphUserResponse = {
  user_id: 'user-2',
  name: 'User Two',
  affiliation: 'Org',
}
const group: RestUserGroup = {
  group_id: 'group-2',
  group_name: 'Group Two',
  owner: 'user-2',
}

vi.mock('./SearchUser', () => ({
  SearchUser: ({
    onUserSelected,
  }: {
    onUserSelected: (user: GraphUserResponse) => void
  }) => <button onClick={() => onUserSelected(user)}>Select user</button>,
}))

vi.mock('./SearchGroup', () => ({
  SearchGroup: ({
    onGroupSelected,
  }: {
    onGroupSelected: (group: RestUserGroup) => void
  }) => <button onClick={() => onGroupSelected(group)}>Select group</button>,
}))

const setup = (
  props?: Partial<{
    users: SelectedCollaborator[]
    groups: SelectedGroup[]
  }>,
) => {
  const onUsersChanged = vi.fn()
  const onGroupsChanged = vi.fn()
  render(
    <CollaboratorSelector
      users={[]}
      groups={[]}
      onUsersChanged={onUsersChanged}
      onGroupsChanged={onGroupsChanged}
      {...props}
    />,
  )
  return {onUsersChanged, onGroupsChanged}
}

describe('CollaboratorSelector', () => {
  it('adds users and groups with the selected role', () => {
    const {onUsersChanged, onGroupsChanged} = setup()

    fireEvent.click(screen.getByRole('button', {name: 'Select user'}))
    expect(onUsersChanged).toHaveBeenCalledWith([
      {role: 'reviewer', info: user},
    ])

    fireEvent.mouseDown(screen.getAllByRole('combobox')[0])
    fireEvent.click(screen.getByRole('option', {name: 'Coauthor'}))
    fireEvent.click(screen.getByRole('tab', {name: 'Add group'}))
    fireEvent.click(screen.getByRole('button', {name: 'Select group'}))
    expect(onGroupsChanged).toHaveBeenCalledWith([
      {role: 'coauthor', info: group},
    ])
  })

  it('filters existing collaborators and supports changing and removing them', () => {
    const existingUser: SelectedCollaborator = {role: 'coauthor', info: user}
    const existingGroup: SelectedGroup = {role: 'reviewer', info: group}
    const {onUsersChanged, onGroupsChanged} = setup({
      users: [existingUser],
      groups: [existingGroup],
    })

    expect(
      screen.getByRole('button', {name: 'Select user'}),
    ).toBeInTheDocument()
    fireEvent.mouseDown(screen.getAllByRole('combobox')[1])
    fireEvent.click(screen.getByRole('option', {name: 'Reviewer'}))
    expect(onUsersChanged).toHaveBeenCalledWith([
      {role: 'reviewer', info: user},
    ])
    fireEvent.click(screen.getByTestId('delete-user-user-2'))
    expect(onUsersChanged).toHaveBeenLastCalledWith([])
    fireEvent.click(screen.getByTestId('delete-group-group-2'))
    expect(onGroupsChanged).toHaveBeenCalledWith([])
  })
})
