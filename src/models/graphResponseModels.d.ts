/* eslint-disable */
/* Created by scripts/generate_models.sh */

export type MErrors = Error[];
export type ErrorType = string;
export type Message = string;
export type Name = string;
export type FirstName = string;
export type LastName = string;
export type Email = string;
export type Affiliation = string;
export type AffiliationAddress = string;
export type UserId = string;
export type Username = string;
export type Created = string;
export type RepoUserId = string;
export type IsAdmin = boolean;
export type IsOasisAdmin = boolean;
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
 * Search for uploads matching the given id. Multiple values can be specified.
 */
export type UploadId = string[];
/**
 * Search for uploads matching the given doi. Multiple values can be specified.
 */
export type Doi = string[];
/**
 * Search for uploads by upload_name.
 *
 * Implicit exact form:
 * - `upload_name=value`
 *
 * Explicit form:
 * - `upload_name={"value":"name","type":"exact"}`
 * - `upload_name={"value":"term","type":"fuzzy"}`
 *
 * Multiple values can be specified.
 */
export type UploadName = string[];
/**
 * If True, only include currently processing uploads.
 * If False, do not include currently processing uploads.
 * If unset, include everything.
 */
export type IsProcessing = boolean;
/**
 * If True: only include published uploads.
 * If False: only include unpublished uploads.
 * If unset: include everything.
 */
export type IsPublished = boolean;
/**
 * Search by the process status.
 */
export type ProcessStatus = string;
/**
 * If True: only include owned uploads.
 * If False: only include shared uploads.
 * If unset: include everything.
 */
export type IsOwned = boolean;
export type MErrors1 = Error[];
export type ProcessRunning = boolean;
export type CurrentProcess = string;
export type ProcessStatus1 = string;
export type LastStatusMessage = string;
export type Errors = string[];
export type Warnings = string[];
export type CompleteTime = string;
export type UploadId1 = string;
export type UploadName1 = string;
export type UploadCreateTime = string;
export type Description = string;
export type Coauthors = UserResponse[];
export type CoauthorGroups = string[];
export type Reviewers = UserResponse[];
export type ReviewerGroups = string[];
export type Writers = UserResponse[];
export type WriterGroups = string[];
export type Viewers = UserResponse[];
export type ViewerGroups = string[];
export type Published = boolean;
export type PublishedTo = string[];
export type PublishTime = string;
export type WithEmbargo = boolean;
export type EmbargoLength = number;
export type License = string;
export type Id = string;
export type NEntries = number;
export type UploadFilesServerPath = string;
export type ProcessingSuccessful = number;
export type ProcessingFailed = number;
export type ProcessRunning1 = boolean;
export type CurrentProcess1 = string;
export type ProcessStatus2 = string;
export type LastStatusMessage1 = string;
export type Errors1 = string[];
export type Warnings1 = string[];
export type CompleteTime1 = string;
export type EntryId = string;
export type EntryCreateTime = string;
export type MainfilePath = string;
export type MainfileKey = string;
export type UploadId2 = string;
export type ParserName = string;
export type MErrors2 = Error[];
export type MErrors3 = Error[];
export type MIs = "File";
export type Path = string;
export type Size = number;
export type MErrors4 = Error[];
export type MIs1 = "Directory";
export type MErrors5 = Error[];
/**
 *
 *         The pages of paginated repeating subsections of this section, by name.
 *         A list cannot carry an `m_response` of its own.
 *
 */
export type SubsectionLists = {
  [k: string]: ArchiveListResponseOptions;
};
export type MErrors6 = Error[];
export type MDef = string;
export type MDefId = string;
export type MatchingLayouts = {
  [k: string]: unknown;
}[];
export type DefaultLayoutId = string;
export type ResolvedLayoutId = string;
export type ResolvedArchiveRequest = {
  [k: string]: unknown;
};
export type DatasetId = string;
export type DatasetName = string;
export type UserId1 = string[];
export type DatasetType = string;
export type Doi1 = string;
export type Prefix = string;
export type MErrors7 = Error[];
export type DatasetId1 = string;
export type DatasetName1 = string;
export type UserId2 = string;
export type Doi2 = string;
export type Pid = string;
export type DatasetCreateTime = string;
export type DatasetModifiedTime = string;
export type DatasetType1 = string;
/**
 * The `owner` allows to limit the scope of the search based on entry ownership.
 * This is useful if you only want to search among all publicly downloadable
 * entries or only among your own entries, etc.
 *
 * These are the possible owner values and their meaning:
 *
 * * `admin`: No restriction. Only usable by an admin user.
 * * `all`: Published entries (with or without embargo), or entries that belong to you
 *     or are shared with you.
 * * `public`: Published entries without embargo.
 * * `shared`: Entries that belong to you or are shared with you.
 * * `staging`: Unpublished entries that belong to you or are shared with you.
 * * `user`: Entries that belong to you.
 * * `visible`: Published entries without embargo, or unpublished entries that belong to
 *     you or are shared with you.
 */
export type Owner = "public" | "all" | "visible" | "shared" | "user" | "staging" | "admin";
/**
 * A query can be a very simple list of parameters. Different parameters or values of the same parameter are combined
 * with a logical **and**.
 * The following query would search for all entries that are VASP calculations,
 * contain *Na* **and** *Cl*, **and** are authored by *Stefano Curtarolo*
 * **and** *Chris Wolverton*.
 * ```json
 * {
 *     "results.material.elements": ["Na", "Cl"],
 *     "results.method.simulation.program_name": "VASP",
 *     "authors": ["Stefano Curtarolo", "Chris Wolverton"]
 * }
 * ```
 *
 * A short cut to change the logical combination of values in a list, is to
 * add a suffix to the quantity `:any`:
 * ```json
 * {
 *     "results.material.elements": ["Na", "Cl"],
 *     "results.method.simulation.program_name": "VASP",
 *     "authors:any": ["Stefano Curtarolo", "Chris Wolverton"]
 * }
 * ```
 *
 * Otherwise, you can also write complex logical combinations of parameters like this:
 * ```json
 * {
 *     "and": [
 *         {
 *             "or": [
 *                 {
 *                     "results.material.elements": ["Cl", "Na"]
 *                 },
 *                 {
 *                     "results.material.elements": ["H", "O"]
 *                 }
 *             ]
 *         },
 *         {
 *             "not": {
 *                 "results.material.symmetry.crystal_system": "cubic"
 *             }
 *         }
 *     ]
 * }
 * ```
 * Other short-cut prefixes are `none:` and `any:` (the default).
 *
 * By default all quantity values have to **equal** the given values to match. For
 * some values you can also use comparison operators like this:
 * ```json
 * {
 *     "upload_create_time": {
 *         "gt": "2020-01-01",
 *         "lt": "2020-08-01"
 *     },
 *     "results.properties.geometry_optimization.final_energy_difference": {
 *         "lte": 1.23e-18
 *     }
 * }
 * ```
 *
 * or shorter with suffixes:
 * ```json
 * {
 *     "upload_create_time:gt": "2020-01-01",
 *     "upload_create_time:lt": "2020-08-01",
 *     "results.properties.geometry_optimization.final_energy_difference:lte": 1.23e-18
 * }
 * ```
 *
 * The searchable quantities are a subset of the NOMAD Archive quantities defined
 * in the NOMAD Metainfo. The searchable quantities also depend on the API endpoint.
 *
 * There is also an additional query parameter that you can use to formulate queries based
 * on the optimade filter language:
 * ```json
 * {
 *     "optimade_filter": "nelements >= 2 AND elements HAS ALL 'Ti', 'O'"
 * }
 * ```
 */
export type Query =
  | And
  | Or
  | Not
  | Nested
  | Criteria
  | Empty
  | {
      [k: string]:
        | number
        | boolean
        | string
        | (number | number | boolean | string | string)[]
        | Range
        | Any_
        | All
        | None_
        | {
            [k: string]: unknown;
          };
    };
export type Not1 =
  | And
  | Or
  | Not
  | Nested
  | Criteria
  | Empty
  | {
      [k: string]:
        | number
        | boolean
        | string
        | (number | number | boolean | string | string)[]
        | Range
        | Any_
        | All
        | None_
        | {
            [k: string]: unknown;
          };
    };
export type Prefix1 = string;
export type Query1 =
  | And
  | Or
  | Not
  | Nested
  | Criteria
  | Empty
  | {
      [k: string]:
        | number
        | boolean
        | string
        | (number | number | boolean | string | string)[]
        | Range
        | Any_
        | All
        | None_
        | {
            [k: string]: unknown;
          };
    };
export type Name1 = string;
export type Value =
  | number
  | boolean
  | string
  | (number | number | boolean | string | string)[]
  | Range
  | Any_
  | All
  | None_
  | {
      [k: string]: unknown;
    };
export type Lt = number | string;
export type Lte = number | string;
export type Gt = number | string;
export type Gte = number | string;
export type Any = (number | number | boolean | string | string)[];
export type All1 = (number | number | boolean | string | string)[];
export type None = (number | number | boolean | string | string)[];
export type Or1 = (
  | And
  | Or
  | Not
  | Nested
  | Criteria
  | Empty
  | {
      [k: string]:
        | number
        | number
        | boolean
        | string
        | string
        | (number | number | boolean | string | string)[]
        | Range
        | Any_
        | All
        | None_
        | {
            [k: string]: unknown;
          };
    }
)[];
export type And1 = (
  | And
  | Or
  | Not
  | Nested
  | Criteria
  | Empty
  | {
      [k: string]:
        | number
        | number
        | boolean
        | string
        | string
        | (number | number | boolean | string | string)[]
        | Range
        | Any_
        | All
        | None_
        | {
            [k: string]: unknown;
          };
    }
)[];
/**
 * Quantities to include for each result. Only those quantities will be
 * returned. At least one id quantity (e.g. `entry_id`) will always be included.
 */
export type Include = string[];
/**
 * Quantities to exclude for each result. Only all other quantities will
 * be returned. The entity's id quantity (e.g. `entry_id`) cannot be excluded.
 */
export type Exclude = string[];
export type Aggregations = {
  [k: string]: AggregationResponse;
};
/**
 * The mandatory name of the quantity for the aggregation. Aggregations
 * can only be computed for those search metadata that have discrete values;
 * an aggregation buckets entries that have the same value for this quantity.
 */
export type Quantity = string;
/**
 * If set to true, top-level search criteria involving the aggregation quantity, will not
 * be applied for this aggregation. Therefore, the aggregation will return all
 * values for the quantity, even if the possible values where filtered by the query.
 *
 * There are two limitations. This is only supported with queries that start with a
 * dictionary. It will not work for queries with a boolean operator. It can only
 * exclude top-level criteria at the root of the query dictionary. Nested criteria,
 * e.g. within complex and/or constructs, cannot be considered. Using this might also
 * prohibit pagination with page_after_value on aggregations in the same request.
 */
export type ExcludeFromSearch = boolean;
/**
 * By default the returned aggregations will provide the number of entries for each
 * value. You can add more metrics. For each metric an additional number will be
 * provided for each value. Metrics are also based on search metadata. Depending on
 * the metric the number will represent either a sum (`calculations` for the number
 * of individual calculation in each code run) or an amount of different values
 * (i.e. `materials` for the amount of different material hashes).
 */
export type Metrics = string[];
/**
 * The amount of aggregation values is limited. This allows you to configure the
 * maximum number of aggregated values to return. If you need to exaust all
 * possible value, use `pagination`.
 */
export type Size1 = number;
/**
 * An optional filter for aggregation values. You can either specify a
 * single string which must be contained in the aggregation value or then
 * provide an array of keywords for which the aggregation will be created.
 *
 * This is only available for non paginated aggregations.
 */
export type Include1 = string[] | string;
/**
 * The number of entries that should be returned for each value in the
 * aggregation.
 */
export type Size2 = number;
/**
 * The entries that were requested for each value.
 */
export type Entries = {
  [k: string]: unknown;
}[];
/**
 * The amount of entries with this value.
 */
export type Count = number;
/**
 * The amount of nested entries with this values. Is the same as count for
 * aggregations on non nested quantities.
 */
export type NestedCount = number;
export type Metrics1 = {
  [k: string]: number;
};
export type Value1 = boolean | number | string;
/**
 * The aggregation data as a list.
 */
export type Data = Bucket[];
/**
 * The mandatory name of the quantity for the aggregation. Aggregations
 * can only be computed for those search metadata that have discrete values;
 * an aggregation buckets entries that have the same value for this quantity.
 */
export type Quantity1 = string;
/**
 * If set to true, top-level search criteria involving the aggregation quantity, will not
 * be applied for this aggregation. Therefore, the aggregation will return all
 * values for the quantity, even if the possible values where filtered by the query.
 *
 * There are two limitations. This is only supported with queries that start with a
 * dictionary. It will not work for queries with a boolean operator. It can only
 * exclude top-level criteria at the root of the query dictionary. Nested criteria,
 * e.g. within complex and/or constructs, cannot be considered. Using this might also
 * prohibit pagination with page_after_value on aggregations in the same request.
 */
export type ExcludeFromSearch1 = boolean;
/**
 * By default the returned aggregations will provide the number of entries for each
 * value. You can add more metrics. For each metric an additional number will be
 * provided for each value. Metrics are also based on search metadata. Depending on
 * the metric the number will represent either a sum (`calculations` for the number
 * of individual calculation in each code run) or an amount of different values
 * (i.e. `materials` for the amount of different material hashes).
 */
export type Metrics2 = string[];
/**
 * The histogram bucketing interval. Provide either this or the number
 * of buckets.
 */
export type Interval = number;
/**
 * The number of buckets to use. Provide either this or the interval.
 * The interval for the bucketing is automatically chosen to achieve
 * the target number of buckets. Notice that for integer data types
 * (int, long, date), the returned number of buckets may be smaller
 * than the requested amount if the histogram range is smaller than
 * the number of buckets. This setting will override the interval.
 */
export type Buckets = number;
export type Offset = number;
/**
 * Start value for the histogram.
 */
export type Min = number;
/**
 * Ending value for the histogram.
 */
export type Max = number;
/**
 * The aggregation data as a list.
 */
export type Data1 = Bucket[];
/**
 * The mandatory name of the quantity for the aggregation. Aggregations
 * can only be computed for those search metadata that have discrete values;
 * an aggregation buckets entries that have the same value for this quantity.
 */
export type Quantity2 = string;
/**
 * If set to true, top-level search criteria involving the aggregation quantity, will not
 * be applied for this aggregation. Therefore, the aggregation will return all
 * values for the quantity, even if the possible values where filtered by the query.
 *
 * There are two limitations. This is only supported with queries that start with a
 * dictionary. It will not work for queries with a boolean operator. It can only
 * exclude top-level criteria at the root of the query dictionary. Nested criteria,
 * e.g. within complex and/or constructs, cannot be considered. Using this might also
 * prohibit pagination with page_after_value on aggregations in the same request.
 */
export type ExcludeFromSearch2 = boolean;
/**
 * By default the returned aggregations will provide the number of entries for each
 * value. You can add more metrics. For each metric an additional number will be
 * provided for each value. Metrics are also based on search metadata. Depending on
 * the metric the number will represent either a sum (`calculations` for the number
 * of individual calculation in each code run) or an amount of different values
 * (i.e. `materials` for the amount of different material hashes).
 */
export type Metrics3 = string[];
/**
 * The date histogram bucketing interval. Deprecated, use calendar_interval
 * or fixed_interval instead.
 */
export type Interval1 = string;
/**
 * The calendar interval for the date histogram (e.g. 1s, 1m, 1h, 1d, 1w, 1M, 1q, 1y).
 * Only one of calendar_interval or fixed_interval can be given.
 */
export type CalendarInterval = string;
/**
 * The fixed interval for the date histogram (e.g. 10m, 2h, 30s).
 * Only one of calendar_interval or fixed_interval can be given.
 */
export type FixedInterval = string;
/**
 * The aggregation data as a list.
 */
export type Data2 = Bucket[];
/**
 * The mandatory name of the quantity for the aggregation. Aggregations
 * can only be computed for those search metadata that have discrete values;
 * an aggregation buckets entries that have the same value for this quantity.
 */
export type Quantity3 = string;
/**
 * If set to true, top-level search criteria involving the aggregation quantity, will not
 * be applied for this aggregation. Therefore, the aggregation will return all
 * values for the quantity, even if the possible values where filtered by the query.
 *
 * There are two limitations. This is only supported with queries that start with a
 * dictionary. It will not work for queries with a boolean operator. It can only
 * exclude top-level criteria at the root of the query dictionary. Nested criteria,
 * e.g. within complex and/or constructs, cannot be considered. Using this might also
 * prohibit pagination with page_after_value on aggregations in the same request.
 */
export type ExcludeFromSearch3 = boolean;
/**
 * By default the returned aggregations will provide the number of entries for each
 * value. You can add more metrics. For each metric an additional number will be
 * provided for each value. Metrics are also based on search metadata. Depending on
 * the metric the number will represent either a sum (`calculations` for the number
 * of individual calculation in each code run) or an amount of different values
 * (i.e. `materials` for the amount of different material hashes).
 */
export type Metrics4 = string[];
/**
 * The target number of buckets. The interval of the buckets is
 * automatically chosen to best achieve that target. The number of buckets
 * returned will always be less than or equal to this target number.
 */
export type Buckets1 = number;
/**
 * The aggregation data as a list.
 */
export type Data3 = Bucket[];
/**
 * The interval that was used for the bucketing.
 */
export type Interval2 = string;
/**
 * The mandatory name of the quantity for the aggregation. Aggregations
 * can only be computed for those search metadata that have discrete values;
 * an aggregation buckets entries that have the same value for this quantity.
 */
export type Quantity4 = string;
/**
 * If set to true, top-level search criteria involving the aggregation quantity, will not
 * be applied for this aggregation. Therefore, the aggregation will return all
 * values for the quantity, even if the possible values where filtered by the query.
 *
 * There are two limitations. This is only supported with queries that start with a
 * dictionary. It will not work for queries with a boolean operator. It can only
 * exclude top-level criteria at the root of the query dictionary. Nested criteria,
 * e.g. within complex and/or constructs, cannot be considered. Using this might also
 * prohibit pagination with page_after_value on aggregations in the same request.
 */
export type ExcludeFromSearch4 = boolean;
export type Data4 = number[];
/**
 * The mandatory name of the quantity for the aggregation. Aggregations
 * can only be computed for those search metadata that have discrete values;
 * an aggregation buckets entries that have the same value for this quantity.
 */
export type Quantity5 = string;
/**
 * If set to true, top-level search criteria involving the aggregation quantity, will not
 * be applied for this aggregation. Therefore, the aggregation will return all
 * values for the quantity, even if the possible values where filtered by the query.
 *
 * There are two limitations. This is only supported with queries that start with a
 * dictionary. It will not work for queries with a boolean operator. It can only
 * exclude top-level criteria at the root of the query dictionary. Nested criteria,
 * e.g. within complex and/or constructs, cannot be considered. Using this might also
 * prohibit pagination with page_after_value on aggregations in the same request.
 */
export type ExcludeFromSearch5 = boolean;
/**
 * The percentile values to compute. Each value must be between 0 and 100.
 * Defaults to [0, 25, 50, 75, 100].
 */
export type Percents = number[];
/**
 * An optional categorical quantity to group by. When provided, separate
 * percentiles are returned for each distinct value of this quantity. When
 * not provided, a single set of percentiles is returned for the entire
 * dataset.
 */
export type GroupBy = string;
/**
 * The maximum number of groups to return when group_by is used. Defaults
 * to 10.
 */
export type GroupBySize = number;
export type Data5 = PercentilesData[];
/**
 * Label for this percentiles group.
 */
export type Label = string;
/**
 * Number of documents in this group.
 */
export type Count1 = number;
/**
 * A list of search quantities to act as metrics on all data. Depending on
 * the metric the number will represent either a sum (`calculations` for the number
 * of individual calculation in each code run) or an amount (cardinality) of
 * different values (i.e. `materials` for the amount of different material hashes).
 */
export type Metrics5 = string[];
export type Data6 = {
  [k: string]: number;
};
/**
 * The entries data as a list. Each item is a dictionary with the metadata for each
 * entry.
 */
export type Data7 = {
  [k: string]: unknown;
}[];
export type Curl = string;
export type Requests = string;
export type NomadLab = string;
export type MErrors8 = Error[];
export type MErrors9 = Error[];
export type MErrors10 = Error[];
/**
 * Search groups by their full id (scalar or list).
 */
export type GroupId = string | string[];
/**
 * Search groups by their members' ids.
 */
export type UserId3 = string;
/**
 * Search groups by parts of their name.
 */
export type SearchTerms = string;
export type GroupId1 = string;
export type GroupName = string;
export type Description1 = string;
export type Members = UserResponse[];
export type MembersInfo = UserGroupMemberResponse[];
export type UserId4 = string;
export type UserGroupMemberRole = "member" | "maintainer" | "owner";
export type MErrors11 = Error[];

export interface GraphResponse {
  users?: UsersResponse;
  entries?: EntriesResponse;
  uploads?: UploadsResponse;
  datasets?: DatasetsResponse;
  search?: SearchResponse;
  metainfo?: MetainfoResponse;
  groups?: GroupsResponse;
}
export interface UsersResponse {
  m_errors?: MErrors;
  [k: string]: UserResponse | "*";
}
export interface Error {
  error_type: ErrorType;
  message: Message;
}
export interface UserResponse {
  name?: Name;
  first_name?: FirstName;
  last_name?: LastName;
  email?: Email;
  affiliation?: Affiliation;
  affiliation_address?: AffiliationAddress;
  user_id?: UserId;
  username?: Username;
  created?: Created;
  repo_user_id?: RepoUserId;
  is_admin?: IsAdmin;
  is_oasis_admin?: IsOasisAdmin;
  uploads?: UploadsResponse;
  entries?: EntriesResponse;
  datasets?: DatasetsResponse;
}
export interface UploadsResponse {
  m_response?: UploadResponseOptions;
  m_errors?: MErrors1;
  [k: string]: UploadResponse | "*" | UploadResponseOptions;
}
export interface UploadResponseOptions {
  pagination?: PaginationResponse;
  query?: UploadProcDataQuery;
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
export interface UploadProcDataQuery {
  upload_id?: UploadId;
  doi?: Doi;
  upload_name?: UploadName;
  is_processing?: IsProcessing;
  is_published?: IsPublished;
  process_status?: ProcessStatus;
  is_owned?: IsOwned;
}
export interface UploadResponse {
  process_running?: ProcessRunning;
  current_process?: CurrentProcess;
  process_status?: ProcessStatus1;
  last_status_message?: LastStatusMessage;
  errors?: Errors;
  warnings?: Warnings;
  complete_time?: CompleteTime;
  upload_id?: UploadId1;
  upload_name?: UploadName1;
  upload_create_time?: UploadCreateTime;
  description?: Description;
  main_author?: UserResponse;
  coauthors?: Coauthors;
  coauthor_groups?: CoauthorGroups;
  reviewers?: Reviewers;
  reviewer_groups?: ReviewerGroups;
  writers?: Writers;
  writer_groups?: WriterGroups;
  viewers?: Viewers;
  viewer_groups?: ViewerGroups;
  published?: Published;
  published_to?: PublishedTo;
  publish_time?: PublishTime;
  with_embargo?: WithEmbargo;
  embargo_length?: EmbargoLength;
  license?: License;
  doi?: DOIResponse;
  n_entries?: NEntries;
  upload_files_server_path?: UploadFilesServerPath;
  processing_successful?: ProcessingSuccessful;
  processing_failed?: ProcessingFailed;
  entries?: EntriesResponse;
  files?: DirectoryResponse;
  included_entries?: IncludedEntries;
}

export interface IncludedEntries {
  query?: object;
  query_error?: object;
  timestamp?: string;
  entry_ids?: string[];
}

export interface DOIResponse {
  id?: Id;
}
export interface EntriesResponse {
  m_response?: EntriesResponseOptions;
  [k: string]: EntryResponse | "*" | EntriesResponseOptions;
}
export interface EntriesResponseOptions {
  pagination?: PaginationResponse;
}
export interface EntryResponse {
  process_running?: ProcessRunning1;
  current_process?: CurrentProcess1;
  process_status?: ProcessStatus2;
  last_status_message?: LastStatusMessage1;
  errors?: Errors1;
  warnings?: Warnings1;
  complete_time?: CompleteTime1;
  entry_id?: EntryId;
  entry_create_time?: EntryCreateTime;
  mainfile_path?: MainfilePath;
  mainfile_key?: MainfileKey;
  upload_id?: UploadId2;
  parser_name?: ParserName;
  m_errors?: MErrors2;
  mainfile?: FileResponse;
  upload?: UploadResponse;
  archive?: MSectionResponse;
  metadata?: EntryMetadataResponse;
  matching_layouts?: MatchingLayouts;
  default_layout_id?: DefaultLayoutId;
  resolved_layout_id?: ResolvedLayoutId;
  resolved_archive_request?: ResolvedArchiveRequest;
}
export interface FileResponse {
  m_errors?: MErrors3;
  m_is?: MIs;
  path?: Path;
  size?: Size;
  entry?: EntryResponse;
  parent?: DirectoryResponse;
}
export interface DirectoryResponse {
  m_errors?: MErrors4;
  m_is?: MIs1;
  m_response?: DirectoryResponseOptions;
  [k: string]: DirectoryResponse | FileResponse | "*" | DirectoryResponseOptions;
}
export interface DirectoryResponseOptions {
  pagination: PaginationResponse;
}
export interface MSectionResponse {
  m_errors?: MErrors5;
  m_response?: ArchiveResponseOptions;
  m_def?: MDefResponse;
  [k: string]: unknown;
}
export interface ArchiveResponseOptions {
  subsection_lists?: SubsectionLists;
}
export interface ArchiveListResponseOptions {
  pagination: PaginationResponse;
}
export interface MDefResponse {
  m_errors?: MErrors6;
  m_response?: ArchiveResponseOptions;
  m_def?: MDef;
  m_def_id?: MDefId;
  [k: string]: unknown;
}
export interface EntryMetadataResponse {
  entry?: EntryResponse;
  [k: string]: unknown;
}
export interface DatasetsResponse {
  m_response?: DatasetResponseOptions;
  m_errors?: MErrors7;
  [k: string]: DatasetResponse | "*" | DatasetResponseOptions;
}
export interface DatasetResponseOptions {
  pagination?: PaginationResponse;
  query?: DatasetQuery;
}
export interface DatasetQuery {
  dataset_id?: DatasetId;
  dataset_name?: DatasetName;
  user_id?: UserId1;
  dataset_type?: DatasetType;
  doi?: Doi1;
  prefix?: Prefix;
}
export interface DatasetResponse {
  dataset_id?: DatasetId1;
  dataset_name?: DatasetName1;
  user_id?: UserId2;
  doi?: Doi2;
  pid?: Pid;
  dataset_create_time?: DatasetCreateTime;
  dataset_modified_time?: DatasetModifiedTime;
  dataset_type?: DatasetType1;
}
export interface SearchResponse {
  m_response?: SearchResponseOptions;
  m_errors?: MErrors8;
  [k: string]: EntryMetadataResponse | "*" | SearchResponseOptions;
}
export interface SearchResponseOptions {
  query?: MetadataResponse;
}
export interface MetadataResponse {
  owner?: Owner;
  query?: Query;
  pagination?: PaginationResponse1;
  required?: MetadataRequired;
  aggregations?: Aggregations;
  data?: Data7;
  code?: CodeResponse;
  es_query?: EsQuery;
}
export interface And {
  and?: And1;
}
export interface Or {
  or?: Or1;
}
export interface Not {
  not?: Not1;
}
export interface Nested {
  prefix: Prefix1;
  query: Query1;
}
export interface Criteria {
  name: Name1;
  value: Value;
}
/**
 * Represents a finite range which can have open or closed ends. Supports
 * several datatypes that have a well-defined comparison operator.
 */
export interface Range {
  lt?: Lt;
  lte?: Lte;
  gt?: Gt;
  gte?: Gte;
}
export interface Any_ {
  any?: Any;
}
export interface All {
  all?: All1;
}
export interface None_ {
  none?: None;
}
export interface Empty {}
export interface PaginationResponse1 {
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
 * Defines which metadata quantities are included or excluded in the response.
 */
export interface MetadataRequired {
  include?: Include;
  exclude?: Exclude;
}
export interface AggregationResponse {
  terms?: TermsAggregationResponse;
  histogram?: HistogramAggregationResponse;
  date_histogram?: DateHistogramAggregationResponse;
  auto_date_histogram?: AutoDateHistogramAggregationResponse;
  min_max?: MinMaxAggregationResponse;
  percentiles?: PercentilesAggregationResponse;
  statistics?: StatisticsAggregationResponse;
}
export interface TermsAggregationResponse {
  quantity: Quantity;
  exclude_from_search?: ExcludeFromSearch;
  metrics?: Metrics;
  pagination?: PaginationResponse;
  size?: Size1;
  include?: Include1;
  /**
   * Optionally, a set of entries can be returned for each value. These are basically
   * example entries that have the respective bucket value.
   */
  entries?: AggregatedEntities;
  data?: Data;
}
export interface AggregatedEntities {
  size?: Size2;
  /**
   * This allows to determined what fields should be returned for each entry.
   */
  required?: MetadataRequired;
}
export interface Bucket {
  entries?: Entries;
  count?: Count;
  nested_count?: NestedCount;
  metrics?: Metrics1;
  value: Value1;
}
export interface HistogramAggregationResponse {
  quantity: Quantity1;
  exclude_from_search?: ExcludeFromSearch1;
  metrics?: Metrics2;
  interval?: Interval;
  buckets?: Buckets;
  offset?: Offset;
  extended_bounds?: Bounds;
  data?: Data1;
}
export interface Bounds {
  min?: Min;
  max?: Max;
}
export interface DateHistogramAggregationResponse {
  quantity: Quantity2;
  exclude_from_search?: ExcludeFromSearch2;
  metrics?: Metrics3;
  interval?: Interval1;
  calendar_interval?: CalendarInterval;
  fixed_interval?: FixedInterval;
  data?: Data2;
}
export interface AutoDateHistogramAggregationResponse {
  quantity: Quantity3;
  exclude_from_search?: ExcludeFromSearch3;
  metrics?: Metrics4;
  buckets?: Buckets1;
  data?: Data3;
  interval?: Interval2;
}
export interface MinMaxAggregationResponse {
  quantity: Quantity4;
  exclude_from_search?: ExcludeFromSearch4;
  data: Data4;
}
export interface PercentilesAggregationResponse {
  quantity: Quantity5;
  exclude_from_search?: ExcludeFromSearch5;
  percents?: Percents;
  group_by?: GroupBy;
  group_by_size?: GroupBySize;
  data?: Data5;
}
export interface PercentilesData {
  label?: Label;
  percentiles?: Percentiles;
  count?: Count1;
}
/**
 * A mapping from percentile value to the computed result. Keys are
 * string representations of the requested percentile values (e.g.
 * "0.0", "25.0", "50.0").
 */
export interface Percentiles {
  [k: string]: number;
}
export interface StatisticsAggregationResponse {
  metrics?: Metrics5;
  data?: Data6;
}
export interface CodeResponse {
  curl: Curl;
  requests: Requests;
  nomad_lab?: NomadLab;
}
/**
 * The elasticsearch query that was used to retrieve the results.
 */
export interface EsQuery {
  [k: string]: unknown;
}
export interface MetainfoResponse {
  m_response?: MetainfoResponseOptions;
  m_errors?: MErrors9;
  [k: string]: MSectionResponse | "*" | MetainfoResponseOptions;
}
export interface MetainfoResponseOptions {
  pagination?: PaginationResponse;
  query?: MetainfoQuery;
}
export interface MetainfoQuery {}
export interface GroupsResponse {
  m_errors?: MErrors10;
  m_response?: GroupResponseOptions;
  [k: string]: UserGroupResponse | "*" | GroupResponseOptions;
}
export interface GroupResponseOptions {
  pagination: PaginationResponse;
  query: UserGroupQuery;
}
export interface UserGroupQuery {
  group_id?: GroupId;
  user_id?: UserId3;
  search_terms?: SearchTerms;
}
export interface UserGroupResponse {
  group_id?: GroupId1;
  group_name?: GroupName;
  description?: Description1;
  owner?: UserResponse;
  members?: Members;
  members_info?: MembersInfo;
  m_errors?: MErrors11;
}
export interface UserGroupMemberResponse {
  user_id?: UserId4;
  role?: UserGroupMemberRole;
  user?: UserResponse;
}
