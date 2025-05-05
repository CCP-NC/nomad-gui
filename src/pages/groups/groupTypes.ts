export enum GroupMemberRole {
  Owner = 'Owner',
  Member = 'Member',
}

export type GroupMembersTableData = {
  name: string | undefined
  userId: string | undefined
  affiliation: string | undefined
  role: GroupMemberRole | undefined
}
