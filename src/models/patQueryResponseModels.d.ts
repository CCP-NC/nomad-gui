/* Created by scripts/generate_models.sh */

/**
 * Search by token name (case-insensitive)
 */
export type Search = string;
/**
 * Filter by explicitly revoked status
 */
export type Revoked = boolean;
/**
 * Filter by active/inactive state
 */
export type State = "active" | "inactive";
/**
 * Only include tokens created at or after this timestamp
 */
export type CreatedAfter = string;
/**
 * Only include tokens created at or before this timestamp
 */
export type CreatedBefore = string;
/**
 * Only include tokens last used at or after this timestamp
 */
export type LastUsedAfter = string;
/**
 * Only include tokens last used at or before this timestamp
 */
export type LastUsedBefore = string;
/**
 * Only include tokens expiring at or after this timestamp
 */
export type ExpiresAfter = string;
/**
 * Only include tokens expiring at or before this timestamp
 */
export type ExpiresBefore = string;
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
export type Id = string;
export type Name = string;
export type Scopes = string[];
export type Description = string;
export type Revoked1 = boolean;
export type CreatedAt = string;
export type ExpiredAt = string;
export type LastUsedAt = string;
export type Data = PATResponse[];

export interface PATQueryResponse {
  query: PATQuery;
  pagination: PaginationResponse;
  data: Data;
}
/**
 * Query parameters for filtering PATs.
 */
export interface PATQuery {
  search?: Search;
  revoked?: Revoked;
  state?: State;
  created_after?: CreatedAfter;
  created_before?: CreatedBefore;
  last_used_after?: LastUsedAfter;
  last_used_before?: LastUsedBefore;
  expires_after?: ExpiresAfter;
  expires_before?: ExpiresBefore;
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
/**
 * Standard representation of a token (safe to return to user).
 */
export interface PATResponse {
  id: Id;
  name: Name;
  scopes: Scopes;
  description?: Description;
  revoked: Revoked1;
  created_at: CreatedAt;
  expired_at?: ExpiredAt;
  last_used_at?: LastUsedAt;
}
