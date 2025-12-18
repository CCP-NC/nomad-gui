/* Created by scripts/generate_models.sh */

/**
 * Search for uploads matching the given id. Multiple values can be specified.
 */
export type UploadId = string[];
/**
 * Search for uploads matching the given upload_name. Multiple values can be specified.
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
 * If a process is running
 */
export type ProcessRunning = boolean;
/**
 * Name of the current or last completed process
 */
export type CurrentProcess = string;
/**
 * The status of the current or last completed process
 */
export type ProcessStatus1 = string;
/**
 * A short, human readable message from the current process, with information about what the current process is doing, or information about the completion (successful or not) of the last process, if no process is currently running.
 */
export type LastStatusMessage = string;
export type Errors = string[];
/**
 * A list of warning messages that occurred during the last processing
 */
export type Warnings = string[];
/**
 * Date and time of the completion of the last process
 */
export type CompleteTime = string;
/**
 * The unique id for the upload.
 */
export type UploadId1 = string;
/**
 * The name of the upload. This can be provided during upload using the `upload_name` query parameter.
 */
export type UploadName1 = string;
/**
 * Date and time of the creation of the upload.
 */
export type UploadCreateTime = string;
/**
 * The main author of the upload.
 */
export type MainAuthor = string;
/**
 * A list of upload coauthors.
 */
export type Coauthors = string[];
/**
 * A list of upload coauthor groups.
 */
export type CoauthorGroups = string[];
/**
 * A list of upload reviewers.
 */
export type Reviewers = string[];
/**
 * A list of upload reviewer groups.
 */
export type ReviewerGroups = string[];
/**
 * All writer users (main author, upload coauthors).
 */
export type Writers = string[];
/**
 * All writer groups (coauthor groups).
 */
export type WriterGroups = string[];
/**
 * All viewer users (main author, upload coauthors, and reviewers)
 */
export type Viewers = string[];
/**
 * All viewer groups (coauthor groups, reviewer groups).
 */
export type ViewerGroups = string[];
/**
 * If this upload is already published.
 */
export type Published = boolean;
/**
 * A list of other NOMAD deployments that this upload was uploaded to already.
 */
export type PublishedTo = string[];
export type PublishTime = string;
/**
 * If the upload has an embargo set (embargo_length not equal to zero).
 */
export type WithEmbargo = boolean;
/**
 * The length of the requested embargo, in months. 0 if no embargo is requested.
 */
export type EmbargoLength = number;
/**
 * The license under which this upload is distributed.
 */
export type License = string;
/**
 * The number of identified entries in this upload.
 */
export type Entries = number;
/**
 * The path to the uploads files on the server.
 */
export type UploadFilesServerPath = string;
/**
 * The upload data as a list. Each item is a dictionary with the data for each
 * upload.
 */
export type Data = UploadProcData[];

export interface UploadProcDataQueryResponse {
  query: UploadProcDataQuery;
  pagination: PaginationResponse;
  data?: Data;
}
export interface UploadProcDataQuery {
  upload_id?: UploadId;
  upload_name?: UploadName;
  is_processing?: IsProcessing;
  is_published?: IsPublished;
  process_status?: ProcessStatus;
  is_owned?: IsOwned;
}
/**
 * Defines the order, size, and page of results.
 */
export interface PaginationResponse {
  page_size?: PageSize;
  order_by?: OrderBy;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction & string;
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
export interface UploadProcData {
  process_running: ProcessRunning;
  current_process?: CurrentProcess;
  process_status?: ProcessStatus1;
  last_status_message?: LastStatusMessage;
  errors: Errors;
  warnings: Warnings;
  complete_time?: CompleteTime;
  upload_id?: UploadId1;
  upload_name?: UploadName1;
  upload_create_time?: UploadCreateTime;
  main_author?: MainAuthor;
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
  with_embargo: WithEmbargo;
  embargo_length: EmbargoLength;
  license: License;
  entries?: Entries;
  upload_files_server_path?: UploadFilesServerPath;
}
