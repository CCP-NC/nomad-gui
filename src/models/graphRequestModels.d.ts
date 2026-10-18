/* eslint-disable */
/* Created by scripts/generate_models.sh */

export type Name = "*";
export type FirstName = "*";
export type LastName = "*";
export type Email = "*";
export type Affiliation = "*";
export type AffiliationAddress = "*";
export type UserId = "*";
export type Username = "*";
export type Created = "*";
export type RepoUserId = "*";
export type IsAdmin = "*";
export type IsOasisAdmin = "*";
/**
 *
 *         The name of the current field, either a quantity or a subsection.
 *         This may differ from the key in the query as the key may contain indices.
 *         This is for internal use and is automatically set by the `RequestConfig` class.
 *         User should NOT set this field.
 *
 */
export type PropertyName = string;
/**
 *
 *         Indicate whether to include or exclude the current quantity/section.
 *         References can be resolved using `resolved`.
 *         The `*` is a shortcut of `plain`.
 *         The `auto_from_layout` directive can be used for server-side request derivation.
 *
 */
export type DirectiveType = "plain" | "resolved" | "auto_from_layout";
/**
 *
 *         An optional layout ID for server-side request derivation. Only used when
 *         `directive` is `auto_from_layout`. If omitted, the backend selects the default
 *         matching layout. If provided, the layout must exist, be enabled, and match the
 *         entry.
 *
 */
export type LayoutId = string;
/**
 *
 *         A list of patterns to match the quantities and subsections of the current section.
 *         The quantities/sections that match the include patterns AND do not match the include patterns are included.
 *         Only one of `include` and `exclude` can be set.
 *
 */
export type Include = string[];
/**
 *
 *         A list of patterns to match the quantities and subsections of the current section.
 *         The quantities/sections that match the include patterns AND do not match the include patterns are included.
 *         Only one of `include` and `exclude` can be set.
 *
 */
export type Exclude = string[];
/**
 *
 *         Indicate the maximum depth to be retrieved for the current section.
 *         If `None`, the depth is unlimited.
 *         This option does not apply to primitive quantities, which are always retrieved.
 *
 */
export type Depth = number;
/**
 *
 *         Indicate the maximum depth to be resolved for references.
 *         If `None`, the depth is unlimited.
 *
 */
export type ResolveDepth = number;
export type ResolveType = "upload" | "user" | "dataset" | "entry";
/**
 *
 *         Indicate the size limit of lists. If assigned, lists longer than this limit will be ignored.
 *
 */
export type MaxListSize = number;
/**
 *
 *         Indicate the size limit of dictionaries. If assigned, dictionaries larger than this limit will be ignored.
 *
 */
export type MaxDictSize = number;
/**
 *
 *         Indicate whether to resolve references in-place.
 *         Deprecated, always set to `False`.
 *         If `false`, the reference string will be kept unchanged.
 *         The resolved quantity/section will be placed in the same archive.
 *
 */
export type ResolveInplace = boolean;
/**
 *
 *         Set to `True` to always get the whole package.
 *         Set to `False` to definitions per section basis.
 *
 */
export type ExportWholePackage = boolean;
/**
 *
 *         Set to `True` to always rewrite references.
 *         This yields a more consistent output but has a performance penalty.
 *
 */
export type AlwaysRewriteReferences = boolean;
/**
 *
 *         Indicate whether to include the definition of the current section.
 *         If `default`, the default original standard definition bundled with the NOMAD will be included.
 *         If `custom`, the custom definition will be included.
 *         If `both`, both original and custom definitions will be included, with custom definitions taking precedence.
 *         If `none`, no definition will be included.
 *
 */
export type DefinitionType = "specialized_only" | "both" | "none";
/**
 *
 *         Control the format of `m_def` values in the response.
 *         If `full` (default), the full definition object is returned as-is.
 *         If `short`, `m_def` is returned as a compact string `"qualified_name@tag"`.
 *         When set to `short`, `include_definition` is implicitly treated as `both`.
 *
 */
export type MDefFormatType = "full" | "short";
/**
 *
 *         The start and end index of the current field if it is a list.
 *         Can be a tuple of one index: (index).
 *         Or a tuple of two indices: (start, end), in which one of two can be `None`.
 *         This index field can be optionally used to slice the list.
 *
 */
export type Index = [unknown] | [unknown, unknown];
/**
 *
 *         Only applies to archives. If `False`, quantities are not included when a
 *         section is walked implicitly, only its subsections are. Explicitly requested
 *         quantities are still returned. Combined with `depth`, this yields the
 *         structure of an archive without its values.
 *         Like other settings, this propagates to the children unless overridden.
 *
 */
export type IncludeQuantities = boolean;
/**
 *
 *         Only applies to archives with `include_quantities` set to `False`. If `True`,
 *         the scalar quantities that label a walked section are still included: the
 *         `label_quantity` of its definition or of one of its base sections, and the
 *         quantities `label`, `name`, `type` and `id`. This allows to show sections by
 *         their labels while loading only the structure of an archive.
 *         Like other settings, this propagates to the children unless overridden.
 *
 */
export type IncludeLabelQuantities = boolean;
/**
 *
 *         Indicate whether to inherit the configuration from the parent section.
 *         This field only applies to the target section only, i.e., it does not propagate to its children.
 *
 */
export type InheritFromParent = boolean;
/**
 *
 *         The pagination configuration used for MongoDB search.
 *         This setting does not propagate to explicitly requested children.
 *         For Token.ENTRIES, Token.UPLOADS and 'm_datasets', different validation rules apply.
 *         Please refer to `DatasetPagination`, `UploadProcDataPagination`, `MetadataPagination` for details.
 *         For archives, see `ArchivePagination`: it pages the items of repeating
 *         subsections, and the page is reported in the `m_response` of the parent
 *         section. Implicitly walked repeating subsections inherit the page size only.
 *
 */
export type Pagination =
  | {
      [k: string]: unknown;
    }
  | ArchivePagination
  | DatasetPagination
  | EntryProcDataPagination
  | MetadataPagination
  | MetainfoPagination
  | RawDirPagination
  | UploadProcDataPagination
  | UserGroupPagination;
/**
 * The number of items of a repeating subsection per page.
 */
export type PageSize = number;
/**
 * The number of the page to return, starting from 1.
 */
export type Page = number;
/**
 *
 *         Select the page that contains the item with the given index. Falls back to
 *         the first page if the index does not exist. Cannot be combined with `page`.
 *
 */
export type PageContaining = number;
/**
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize1 = number;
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
export type Page1 = number;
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
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize2 = number;
/**
 * The results are ordered by the values of this field. If omitted, default
 * ordering is applied.
 */
export type OrderBy1 = string;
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
export type PageAfterValue1 = string;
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
export type Page2 = number;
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
export type PageOffset1 = number;
/**
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize3 = number;
/**
 * The results are ordered by the values of this field. You can order
 * by any indexed scalar value, or one following two special fields:
 *
 *  - `_score`: Sorts by relevance score.
 *  - `_doc`: Use when sorting does not matter, gives the best performance.
 *
 * If omitted, default ordering is applied.
 */
export type OrderBy2 = string;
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
export type PageAfterValue2 = string;
/**
 * For simple, index-based pagination, this should contain the number of the
 * requested page (1-based). When provided in a request, this attribute can be
 * used instead of `page_after_value` to jump to a particular results page.
 *
 * However, you can only retrieve up to the 10.000th entry with a page number.
 * Only one, `page`, `page_offset` or `page_after_value`, can be used.
 */
export type Page3 = number;
/**
 * Return the page that follows the given number of entries. Overwrites
 * `page` and `page_after_value`.
 *
 * However, you can only retrieve up to the 10.000th entry.
 * Only one, `page`, `page_offset` or `page_after_value`, can be used.
 */
export type PageOffset2 = number;
/**
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize4 = number;
/**
 * The results are ordered by the values of this field. If omitted, default
 * ordering is applied.
 */
export type OrderBy3 = string;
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
export type PageAfterValue3 = string;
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
export type Page4 = number;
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
export type PageOffset3 = number;
/**
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize5 = number;
/**
 * The results are ordered by the values of this field. If omitted, default
 * ordering is applied.
 */
export type OrderBy4 = string;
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
export type PageAfterValue4 = string;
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
export type Page5 = number;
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
export type PageOffset4 = number;
/**
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize6 = number;
/**
 * The results are ordered by the values of this field. If omitted, default
 * ordering is applied.
 */
export type OrderBy5 = string;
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
export type PageAfterValue5 = string;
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
export type Page6 = number;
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
export type PageOffset5 = number;
/**
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize7 = number;
/**
 * The results are ordered by the values of this field. If omitted, default
 * ordering is applied.
 */
export type OrderBy6 = string;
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
export type PageAfterValue6 = string;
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
export type Page7 = number;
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
export type PageOffset6 = number;
/**
 *
 *         The query configuration used for either mongo or elastic search.
 *         This setting does not propagate to its children.
 *         It can only be defined at the root levels including Token.ENTRIES, Token.UPLOADS and 'm_datasets'.
 *         For Token.ENTRIES, the query is used in elastic search. It must comply with `WithQuery`.
 *         For Token.UPLOADS, the query is used in mongo search. It must comply with `UploadProcDataQuery`.
 *         For Token.DATASETS, the query is used in mongo search. It must comply with `DatasetQuery`.
 *         For Token.GROUPS, the query is used in mongo search. It must comply with `UserGroupQuery`.
 *
 */
export type Query =
  | {
      [k: string]: unknown;
    }
  | DatasetQuery
  | EntryQuery
  | Metadata
  | MetainfoQuery
  | UploadProcDataQuery
  | UserGroupQuery;
export type DatasetId = string;
export type DatasetName = string;
export type UserId1 = string[];
export type DatasetType = string;
export type Doi = string;
export type Prefix = string;
/**
 *
 *     Provide a list of regex patterns to match the mainfile. Case sensitive.
 *
 */
export type Mainfile = string[];
/**
 *
 *     Provide a list of regex patterns to match the parser names. Case sensitive.
 *
 */
export type ParserName = string[];
/**
 *
 *     Provide a list of regex patterns to match the references. Case sensitive.
 *
 */
export type References = string[];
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
export type Query2 =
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
export type Include1 = string[];
/**
 * Quantities to exclude for each result. Only all other quantities will
 * be returned. The entity's id quantity (e.g. `entry_id`) cannot be excluded.
 */
export type Exclude1 = string[];
/**
 * Defines additional aggregations to return. There are different types of
 * aggregations: `terms`, `histogram`, `data_histogram`, `min_max`.
 */
export type Aggregations = {
  [k: string]: Aggregation;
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
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize8 = number;
/**
 * Either the string "count", "value", or the name of a quantity. If omitted the buckets
 * will be ordered by the item "count".
 *
 * If you provide a quantity, all items
 * in a bucket must have the same value for this quantity. For example, aggregating
 * entries on `upload_id` and ordering with the buckets by `upload_create_time` is fine,
 * because all entries in an upload have the same `upload_create_time`. The API cannot
 * check this rule and the results will be unpredictable.
 *
 * If you want to order by the bucket values, you can either use "value" or use
 * the aggregation quantity to `order_by`. The result will be the same, because
 * the bucket values are the quantity values.
 */
export type OrderBy7 = string;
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
export type PageAfterValue7 = string;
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
export type Page8 = number;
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
export type PageOffset7 = number;
/**
 * The amount of aggregation values is limited. This allows you to configure the
 * maximum number of aggregated values to return. If you need to exaust all
 * possible value, use `pagination`.
 */
export type Size = number;
/**
 * An optional filter for aggregation values. You can either specify a
 * single string which must be contained in the aggregation value or then
 * provide an array of keywords for which the aggregation will be created.
 *
 * This is only available for non paginated aggregations.
 */
export type Include2 = string[] | string;
/**
 * The number of entries that should be returned for each value in the
 * aggregation.
 */
export type Size1 = number;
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
export type Metrics1 = string[];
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
export type Metrics2 = string[];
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
export type Metrics3 = string[];
/**
 * The target number of buckets. The interval of the buckets is
 * automatically chosen to best achieve that target. The number of buckets
 * returned will always be less than or equal to this target number.
 */
export type Buckets1 = number;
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
/**
 * A list of search quantities to act as metrics on all data. Depending on
 * the metric the number will represent either a sum (`calculations` for the number
 * of individual calculation in each code run) or an amount (cardinality) of
 * different values (i.e. `materials` for the amount of different material hashes).
 */
export type Metrics4 = string[];
/**
 * Search for uploads matching the given id. Multiple values can be specified.
 */
export type UploadId = string[];
/**
 * Search for uploads matching the given doi. Multiple values can be specified.
 */
export type Doi1 = string[];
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
/**
 * Search groups by their full id (scalar or list).
 */
export type GroupId = string | string[];
/**
 * Search groups by their members' ids.
 */
export type UserId2 = string;
/**
 * Search groups by parts of their name.
 */
export type SearchTerms = string;
export type ProcessRunning = "*";
export type CurrentProcess = "*";
export type ProcessStatus1 = "*";
export type LastStatusMessage = "*";
export type Errors = "*";
export type Warnings = "*";
export type CompleteTime = "*";
export type UploadId1 = "*";
export type UploadName1 = "*";
export type UploadCreateTime = "*";
export type Description = "*";
export type Coauthors = "*";
export type CoauthorGroups = "*";
export type Reviewers = "*";
export type ReviewerGroups = "*";
export type Writers = "*";
export type WriterGroups = "*";
export type Viewers = "*";
export type ViewerGroups = "*";
export type Published = "*";
export type PublishedTo = "*";
export type PublishTime = "*";
export type WithEmbargo = "*";
export type EmbargoLength = "*";
export type License = "*";
export type Id = "*";
export type NEntries = "*";
export type UploadFilesServerPath = "*";
export type ProcessingSuccessful = "*";
export type ProcessingFailed = "*";
export type ProcessRunning1 = "*";
export type CurrentProcess1 = "*";
export type ProcessStatus2 = "*";
export type LastStatusMessage1 = "*";
export type Errors1 = "*";
export type Warnings1 = "*";
export type CompleteTime1 = "*";
export type EntryId = "*";
export type EntryCreateTime = "*";
export type MainfilePath = "*";
export type MainfileKey = "*";
export type UploadId2 = "*";
export type ParserName1 = "*";
export type MIs = "File";
export type Path = "*";
export type Size2 = "*";
export type MIs1 = "Directory";
export type MDef = "*";
export type MDefId = "*";
export type MatchingLayouts = "*";
export type DefaultLayoutId = "*";
export type ResolvedLayoutId = "*";
export type ResolvedArchiveRequest = {
  [k: string]: "*";
};
export type DatasetId1 = "*";
export type DatasetName1 = "*";
export type UserId3 = "*";
export type Doi2 = "*";
export type Pid = "*";
export type DatasetCreateTime = "*";
export type DatasetModifiedTime = "*";
export type DatasetType1 = "*";
export type GroupId1 = "*";
export type GroupName = "*";
export type Description1 = "*";
export type Members = "*";
export type MembersInfo = "*";

export interface GraphRequest {
  users?: UsersRequest;
  entries?: EntriesRequest;
  uploads?: UploadsRequest;
  datasets?: DatasetsRequest;
  search?: SearchRequest;
  metainfo?: MetainfoRequest;
  groups?: GroupsRequest;
}
export interface UsersRequest {
  [k: string]: UserRequest | "*";
}
export interface UserRequest {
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
  m_request?: RequestConfig;
  uploads?: UploadsRequest;
  entries?: EntriesRequest;
  datasets?: DatasetsRequest;
}
/**
 * A class to represent the query configuration.
 * An instance of `RequestConfig` shall be attached to each required field.
 * The `RequestConfig` is used to determine the following.
 *     1. Whether the field should be included/excluded.
 *     2. For reference, whether the reference should be resolved, and how to resolve it.
 * Each field can be handled differently.
 */
export interface RequestConfig {
  property_name?: PropertyName;
  directive?: DirectiveType;
  layout_id?: LayoutId;
  include?: Include;
  exclude?: Exclude;
  depth?: Depth;
  resolve_depth?: ResolveDepth;
  /**
   *
   *         Indicate how the current data should be interpreted.
   *         This option does not affect normal quantities/sections and should be left unassigned in most cases.
   *         If a value is assigned, for example `upload`, the target data will be treated as an upload id and
   *         the corresponding information will be retrieved.
   *         The original data will be left as it is if the assigned resolve type cannot find additional information.
   *
   */
  resolve_type?: ResolveType;
  max_list_size?: MaxListSize;
  max_dict_size?: MaxDictSize;
  resolve_inplace?: ResolveInplace;
  export_whole_package?: ExportWholePackage;
  always_rewrite_references?: AlwaysRewriteReferences;
  include_definition?: DefinitionType;
  m_def_format?: MDefFormatType;
  index?: Index;
  include_quantities?: IncludeQuantities;
  include_label_quantities?: IncludeLabelQuantities;
  inherit_from_parent?: InheritFromParent;
  pagination?: Pagination;
  query?: Query;
}
/**
 * Pagination of the items of a repeating subsection. The order is fixed to the
 * archive order. The properties of a section are never paged.
 */
export interface ArchivePagination {
  page_size?: PageSize;
  page?: Page;
  page_containing?: PageContaining;
}
export interface DatasetPagination {
  page_size?: PageSize1;
  order_by?: OrderBy;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue;
  page?: Page1;
  page_offset?: PageOffset;
}
export interface EntryProcDataPagination {
  page_size?: PageSize2;
  order_by?: OrderBy1;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue1;
  page?: Page2;
  page_offset?: PageOffset1;
}
export interface MetadataPagination {
  page_size?: PageSize3;
  order_by?: OrderBy2;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue2;
  page?: Page3;
  page_offset?: PageOffset2;
}
export interface MetainfoPagination {
  page_size?: PageSize4;
  order_by?: OrderBy3;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue3;
  page?: Page4;
  page_offset?: PageOffset3;
}
export interface RawDirPagination {
  page_size?: PageSize5;
  order_by?: OrderBy4;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue4;
  page?: Page5;
  page_offset?: PageOffset4;
}
export interface UploadProcDataPagination {
  page_size?: PageSize6;
  order_by?: OrderBy5;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue5;
  page?: Page6;
  page_offset?: PageOffset5;
}
export interface UserGroupPagination {
  page_size?: PageSize7;
  order_by?: OrderBy6;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue6;
  page?: Page7;
  page_offset?: PageOffset6;
}
export interface DatasetQuery {
  dataset_id?: DatasetId;
  dataset_name?: DatasetName;
  user_id?: UserId1;
  dataset_type?: DatasetType;
  doi?: Doi;
  prefix?: Prefix;
}
export interface EntryQuery {
  mainfile?: Mainfile;
  parser_name?: ParserName;
  references?: References;
}
export interface Metadata {
  owner?: Owner;
  query?: Query1;
  pagination?: MetadataPagination;
  required?: MetadataRequired;
  aggregations?: Aggregations;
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
  query: Query2;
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
/**
 * Defines which metadata quantities are included or excluded in the response.
 */
export interface MetadataRequired {
  include?: Include1;
  exclude?: Exclude1;
}
export interface Aggregation {
  /**
   * A `terms` aggregation allows to get the values of a quantity that occur in
   * the search query result data. For each value, a bucket is created with
   * information about how many entries have the value (or additional metrics).
   * For example to get all entries that use a certain code, you can use:
   * ```json
   * {
   *     "aggregations": {
   *         "all_codes": {
   *             "terms": {
   *                 "quantity": "results.method.simulation.program_name"
   *             }
   *         }
   *     }
   * }
   * ```
   *
   * Terms aggregations can also be used to paginate though all values of a certain
   * quantities. Each page will be companied with a `page_after_value` that
   * can be used to retrieve the next value. For example to go through all datasets
   * available in the search query:
   * ```json
   * {
   *     "aggregations": {
   *         "all_datasets": {
   *             "terms": {
   *                 "quantity": "datasets",
   *                 "pagination": {
   *                     "page_size": 100
   *                 }
   *             }
   *         }
   *     }
   * }
   * ```
   */
  terms?: TermsAggregation;
  /**
   * A `histogram` aggregation allows to get the ranges quantity values and
   * how many (or another metrics) entries exhibit values in those ranges:
   *
   * ```json
   * {
   *     "aggregations": {
   *         "calculations_per_entry": {
   *             "histogram": {
   *                 "quantity": "properties.n_calculations",
   *                 "interval": 10
   *             }
   *         }
   *     }
   * }
   * ```
   *
   * The used quantity must be a float or int typed quantity. An interval is
   * mandatory and determines the bucket size.
   */
  histogram?: HistogramAggregation;
  /**
   * A `date_histogram` aggregation is like a normal `histogram` but for date valued
   * quantities.:
   *
   * ```json
   * {
   *     "aggregations": {
   *         "upload_create_times": {
   *             "date_histogram": {
   *                 "quantity": "upload_create_time",
   *                 "interval": "1M"
   *             }
   *         }
   *     }
   * }
   * ```
   *
   * The used quantity must be a datetime typed quantity. Intervals are strings
   * that determine a time period. The default is one month, `1M`.
   */
  date_histogram?: DateHistogramAggregation;
  /**
   * A `auto_date_histogram` aggregation is like a normal
   * `date_histogram` but instead of providing an explicit time step,
   * you can provide a target number of buckets.:
   *
   * ```json
   * {
   *     "aggregations": {
   *         "upload_create_times": {
   *             "auto_date_histogram": {
   *                 "quantity": "upload_create_time",
   *                 "buckets": "10"
   *             }
   *         }
   *     }
   * }
   * ```
   *
   * The used quantity must be a datetime typed quantity. Buckets are
   * integer numbers that determine the targeted amount of buckets.
   * Notice that number of buckets returned will always be less than or
   * equal to this target number. The default is to target 10 buckets.
   */
  auto_date_histogram?: AutoDateHistogramAggregation;
  /**
   * A `min_max` aggregation allows to get the minumum and maximum quantity values:
   *
   * ```json
   * {
   *     "aggregations": {
   *         "calculations_per_entry": {
   *             "min_max": {
   *                 "quantity": "results.properties.n_calculations"
   *             }
   *         }
   *     }
   * }
   * ```
   *
   * The used quantity must be a float or int typed quantity.
   */
  min_max?: MinMaxAggregation;
  /**
   * A `percentiles` aggregation computes the specified percentile values
   * for a numeric quantity. By default it returns the 0th, 25th, 50th,
   * 75th and 100th percentiles but arbitrary percentile values can be
   * requested via the `percents` parameter. Optionally a `group_by`
   * quantity can be specified to obtain separate percentiles for each
   * distinct value of that categorical quantity.
   *
   * ```json
   * {
   *     "aggregations": {
   *         "energy_distribution": {
   *             "percentiles": {
   *                 "quantity": "results.properties.electronic.band_structure_electronic.band_gap.value",
   *                 "percents": [10, 50, 90],
   *                 "group_by": "results.method.simulation.program_name",
   *                 "group_by_size": 10
   *             }
   *         }
   *     }
   * }
   * ```
   *
   * The used quantity must be a float or int typed quantity.
   */
  percentiles?: PercentilesAggregation;
  /**
   * A `statistics` aggregation allows to get metrics (sums or cardinalities) from all data
   * that matches the search.
   *
   * ```json
   * {
   *     "aggregations": {
   *         "statistics": {
   *             "global": {
   *                 "metrics": ["results.properties.n_calculations", "results.material.material_id"]
   *             }
   *         }
   *     }
   * }
   * ```
   */
  statistics?: StatisticsAggregation;
}
export interface TermsAggregation {
  quantity: Quantity;
  exclude_from_search?: ExcludeFromSearch;
  metrics?: Metrics;
  /**
   * Only the data few values are returned for each API call. Aggregation
   * pagination allows to get all available values by pagination. It also allows to
   * order values.
   *
   * You can only use pagination (to page through all available values) or size (to
   * get the size number of values with the most available data).
   */
  pagination?: AggregationPagination;
  size?: Size;
  include?: Include2;
  /**
   * Optionally, a set of entries can be returned for each value. These are basically
   * example entries that have the respective bucket value.
   */
  entries?: AggregatedEntities;
}
export interface AggregationPagination {
  page_size?: PageSize8;
  order_by?: OrderBy7;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
  page_after_value?: PageAfterValue7;
  page?: Page8;
  page_offset?: PageOffset7;
}
export interface AggregatedEntities {
  size?: Size1;
  /**
   * This allows to determined what fields should be returned for each entry.
   */
  required?: MetadataRequired;
}
export interface HistogramAggregation {
  quantity: Quantity1;
  exclude_from_search?: ExcludeFromSearch1;
  metrics?: Metrics1;
  interval?: Interval;
  buckets?: Buckets;
  offset?: Offset;
  extended_bounds?: Bounds;
}
export interface Bounds {
  min?: Min;
  max?: Max;
}
export interface DateHistogramAggregation {
  quantity: Quantity2;
  exclude_from_search?: ExcludeFromSearch2;
  metrics?: Metrics2;
  interval?: Interval1;
  calendar_interval?: CalendarInterval;
  fixed_interval?: FixedInterval;
}
export interface AutoDateHistogramAggregation {
  quantity: Quantity3;
  exclude_from_search?: ExcludeFromSearch3;
  metrics?: Metrics3;
  buckets?: Buckets1;
}
export interface MinMaxAggregation {
  quantity: Quantity4;
  exclude_from_search?: ExcludeFromSearch4;
}
export interface PercentilesAggregation {
  quantity: Quantity5;
  exclude_from_search?: ExcludeFromSearch5;
  percents?: Percents;
  group_by?: GroupBy;
  group_by_size?: GroupBySize;
}
export interface StatisticsAggregation {
  metrics?: Metrics4;
}
export interface MetainfoQuery {}
export interface UploadProcDataQuery {
  upload_id?: UploadId;
  doi?: Doi1;
  upload_name?: UploadName;
  is_processing?: IsProcessing;
  is_published?: IsPublished;
  process_status?: ProcessStatus;
  is_owned?: IsOwned;
}
export interface UserGroupQuery {
  group_id?: GroupId;
  user_id?: UserId2;
  search_terms?: SearchTerms;
}
export interface UploadsRequest {
  m_request?: UploadRequestOptions;
  [k: string]: UploadRequest | "*" | UploadRequestOptions;
}
export interface UploadRequestOptions {
  pagination?: UploadProcDataPagination;
  query?: UploadProcDataQuery;
}
export interface UploadRequest {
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
  main_author?: UserRequest;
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
  doi?: DOIRequest;
  n_entries?: NEntries;
  upload_files_server_path?: UploadFilesServerPath;
  processing_successful?: ProcessingSuccessful;
  processing_failed?: ProcessingFailed;
  entries?: EntriesRequest;
  files?: DirectoryRequest;
  included_entries?: '*';
}
export interface DOIRequest {
  id?: Id;
}
export interface EntriesRequest {
  m_request?: EntriesRequestOptions;
  [k: string]: EntryRequest | "*" | EntriesRequestOptions;
}
export interface EntriesRequestOptions {
  pagination?: EntryProcDataPagination;
}
export interface EntryRequest {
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
  parser_name?: ParserName1;
  mainfile?: FileRequest;
  upload?: UploadRequest;
  archive?: MSectionRequest;
  metadata?: EntryMetadataRequest;
  matching_layouts?: MatchingLayouts;
  default_layout_id?: DefaultLayoutId;
  resolved_layout_id?: ResolvedLayoutId;
  resolved_archive_request?: ResolvedArchiveRequest;
}
export interface FileRequest {
  m_is?: MIs;
  m_request?: RequestConfig;
  path?: Path;
  size?: Size2;
  entry?: EntryRequest;
  parent?: DirectoryRequest;
}
export interface DirectoryRequest {
  m_is?: MIs1;
  m_request?: RequestConfig;
  [k: string]: DirectoryRequest | FileRequest | "*" | RequestConfig;
}
export interface MSectionRequest {
  m_request?: RequestConfig;
  m_def?: MDefRequest;
  [k: string]: unknown;
}
export interface MDefRequest {
  m_request?: RequestConfig;
  m_def?: MDef;
  m_def_id?: MDefId;
  [k: string]: unknown;
}
export interface EntryMetadataRequest {
  entry?: EntryRequest;
  [k: string]: unknown;
}
export interface DatasetsRequest {
  m_request?: DatasetRequestOptions;
  [k: string]: DatasetRequest | "*" | DatasetRequestOptions;
}
export interface DatasetRequestOptions {
  pagination?: DatasetPagination;
  query?: DatasetQuery;
}
export interface DatasetRequest {
  dataset_id?: DatasetId1;
  dataset_name?: DatasetName1;
  user_id?: UserId3;
  doi?: Doi2;
  pid?: Pid;
  dataset_create_time?: DatasetCreateTime;
  dataset_modified_time?: DatasetModifiedTime;
  dataset_type?: DatasetType1;
}
export interface SearchRequest {
  m_request?: SearchRequestOptions;
  [k: string]: EntryMetadataRequest | "*" | SearchRequestOptions;
}
export interface SearchRequestOptions {
  query?: Metadata;
}
export interface MetainfoRequest {
  m_request?: MetainfoRequestOptions;
  [k: string]: MSectionRequest | "*" | MetainfoRequestOptions;
}
export interface MetainfoRequestOptions {
  pagination?: MetainfoPagination;
  query?: MetainfoQuery;
}
export interface GroupsRequest {
  m_request?: GroupRequestOptions;
  [k: string]: UserGroupRequest | "*" | GroupRequestOptions;
}
export interface GroupRequestOptions {
  pagination: UserGroupPagination;
  query: UserGroupQuery;
}
export interface UserGroupRequest {
  group_id?: GroupId1;
  group_name?: GroupName;
  description?: Description1;
  owner?: UserRequest;
  members?: Members;
  members_info?: MembersInfo;
}
