/* Created by scripts/generate_models.sh */

/**
 * Displayed name of the group.
 */
export type GroupName = string;
/**
 * Description of the group.
 */
export type Description = string;
/**
 * Group members with user_id and role.
 */
export type MembersInfo = UserGroupMember[];
/**
 * User id of the member.
 */
export type UserId = string;
/**
 * Role of the member in the group.
 */
export type UserGroupMemberRole = "member" | "maintainer" | "owner";
/**
 * User ids of the group members (includes owner). Deprecated: Use 'members_info' instead.
 */
export type Members = string[];

/**
 * Model for creating or editing user groups.
 * To modify members, use the 'members_info' field containing a
 * full list of all members with their user_id and role.
 *
 * For backward compatibility, the deprecated 'members' field can be used instead.
 */
export interface UserGroupEdit {
  group_name?: GroupName;
  description?: Description;
  members_info?: MembersInfo;
  members?: Members;
}
export interface UserGroupMember {
  user_id: UserId;
  role?: UserGroupMemberRole;
}
