/* Created by scripts/generate_models.sh */

/**
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize = number;
/**
 * The results are ordered by the values of this field. If omitted, default
 * ordering is applied.
 */
export type OrderBy = string;
/**
 * Order direction, either ascending (`asc`) or descending (`desc`)
 */
export type Direction = "asc" | "desc";
/**
 * This attribute defines the position after which the page begins, and is used
 * to navigate through the total list of results.
 *
 * When requesting the first page, no value should be provided for
 * `page_after_value`. Each response will contain a value `next_page_after_value`,
 * which can be used to obtain the next page (by setting `page_after_value` in
 * your next request to this value).
 *
 * The field is encoded as a string, and the format of `page_after_value` and
 * `next_page_after_value` depends on which API method is used.
 *
 * Some API functions additionally allows a simplified navigation, by specifying
 * the page number in the key `page`. It is however always possible to use
 * `page_after_value` and `next_page_after_value` to iterate through the results.
 */
export type PageAfterValue = string;
/**
 * The number of the page (1-based). When provided in a request, this attribute
 * can be used instead of `page_after_value` to jump to a particular results page.
 *
 * **NOTE #1**: the option to request pages by submitting the `page` number is
 * limited. There are api calls where this attribute cannot be used for indexing,
 * or where it can only be used partially. **If you want to just iterate through
 * all the results, always use the `page_after_value` and `next_page_after_value`!**
 *
 * **NOTE #2**: Only one, `page`, `page_offset` or `page_after_value`, can be used.
 */
export type Page = number;
/**
 * The number of skipped entries. When provided in a request, this attribute
 * can be used instead of `page_after_value` to jump to a particular results page.
 *
 * **NOTE #1**: the option to request pages by submitting the `page_offset` number is
 * limited. There are api calls where this attribute cannot be used for indexing,
 * or where it can only be used partially. **If you want to just iterate through
 * all the results, always use the `page_after_value` and `next_page_after_value`!**
 *
 * **NOTE #2**: Only one, `page`, `page_offset` or `page_after_value`, can be used.
 */
export type PageOffset = number;
/**
 * The total number of results that fit the given query. This is independent of
 * any pagination and aggregations.
 */
export type Total = number;
/**
 * The *next* value to be used as `page_after_value` in a follow up requests, to get
 * the next page of results. If no more results are available, `next_page_after_value`
 * will not be set.
 */
export type NextPageAfterValue = string;
/**
 * The url of the current page. Only applicable for GET requests.
 */
export type PageUrl = string;
/**
 * The url to get the next page. Only applicable for GET requests.
 */
export type NextPageUrl = string;
/**
 * The url to get the previous page. **NOTE:** Only applicable for some API methods,
 * (namely, where indexing by `page` is possible), and only for GET requests.
 */
export type PrevPageUrl = string;
/**
 * The url to get the first page. Only applicable for GET requests.
 */
export type FirstPageUrl = string;
/**
 * Unique id of the group.
 */
export type GroupId = string;
/**
 * Displayed name of the group.
 */
export type GroupName = string;
/**
 * Description of the group.
 */
export type Description = string;
/**
 * User id of the group owner. Mirrored from 'members_info'.
 */
export type Owner = string;
/**
 * User ids of the group members (includes owner). Mirrored from 'members_info'.
 */
export type Members = string[];
/**
 * User id of the member.
 */
export type UserId = string;
/**
 * Role of the member in the group.
 */
export type UserGroupMemberRole = "member" | "maintainer" | "owner";
/**
 * Group members with user ids and roles.
 */
export type MembersInfo = UserGroupMember[];
export type Data = UserGroup[];

export interface UserGroupResponse {
  pagination?: PaginationResponse;
  data: Data;
}
export interface PaginationResponse {
  page_size?: PageSize;
  order_by?: OrderBy;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue;
  page?: Page;
  page_offset?: PageOffset;
  total: Total;
  next_page_after_value?: NextPageAfterValue;
  page_url?: PageUrl;
  next_page_url?: NextPageUrl;
  prev_page_url?: PrevPageUrl;
  first_page_url?: FirstPageUrl;
}
export interface UserGroup {
  group_id: GroupId;
  group_name?: GroupName;
  description?: Description;
  owner: Owner;
  members?: Members;
  members_info?: MembersInfo;
}
export interface UserGroupMember {
  user_id: UserId;
  role?: UserGroupMemberRole;
}
