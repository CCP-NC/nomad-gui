import {UserGroupMemberRole} from './userGroupResponseModels'
import {exhaustiveOptions} from './utils'

export type {UserGroupMemberRole} from './userGroupResponseModels'

export type {
  UserGroupRequest as GraphUserGroupRequest,
  GroupsRequest as GraphUserGroupsRequest,
} from './graphRequestModels'

export type {
  UserGroupResponse as GraphUserGroupResponse,
  GroupsResponse as GraphUserGroupsResponse,
  MembersInfo as GraphUserGroupMembersInfo,
  UserResponse as GraphUserResponse,
} from './graphResponseModels'

export type {UserGroupEdit as RestUserGroupEdit} from './userGroupEditRequestModels'

export type {UserGroup as RestUserGroup} from './userGroupResponseModels'

export type GroupMembersTableData = {
  name: string
  userId: string
  affiliation: string
  role: UserGroupMemberRole
}

export const userGroupMemberRoleOptions = exhaustiveOptions<UserGroupMemberRole>()({
  owner: { value: 'owner', label: 'Owner', disabled: true },
  maintainer: { value: 'maintainer', label: 'Maintainer', disabled: false },
  member: { value: 'member', label: 'Member', disabled: false },
})
