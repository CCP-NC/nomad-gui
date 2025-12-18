/* Created by scripts/generate_models.sh */

/**
 * Search groups by their full id (scalar or list).
 */
export type GroupId = string | string[];
/**
 * Search groups by their members' ids.
 */
export type UserId = string;
/**
 * Search groups by parts of their name.
 */
export type SearchTerms = string;

export interface UserGroupQuery {
  group_id?: GroupId;
  user_id?: UserId;
  search_terms?: SearchTerms;
}
