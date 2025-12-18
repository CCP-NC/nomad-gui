/* Created by scripts/generate_models.sh */

export type Parsers = string[];
export type MetainfoPackages = string[];
/**
 * Name of the code or input format
 */
export type CodeName = string;
/**
 * Homepage of the code or input format
 */
export type CodeHomepage = string;
export type Codes = CodeInfoModel[];
export type Normalizers = string[];
/**
 * List of plugin entry points that are activated in this deployment.
 */
export type PluginEntryPoints = {
  [k: string]: unknown;
}[];
/**
 * List of plugin packages that are installed in this deployment.
 */
export type PluginPackages = {
  [k: string]: unknown;
}[];
/**
 * Number of entries in NOMAD
 */
export type NEntries = number;
/**
 * Number of uploads in NOMAD
 */
export type NUploads = number;
/**
 * Accumulated number of quantities over all entries in the Archive
 */
export type NQuantities = number;
/**
 * Accumulated number of calculations, e.g. total energy calculations in the Archive
 */
export type NCalculations = number;
/**
 * Number of materials in NOMAD
 */
export type NMaterials = number;
/**
 */
export type SearchQuantities = {
  [k: string]: unknown;
};
export type Version = string;
export type Deployment = string;
export type Oasis = boolean;
/**
 * A deprecated field that always contains an empty value to retain some compatibility
 * with older GUIs.
 */
export type Git = {
  [k: string]: unknown;
};

export interface InfoModel {
  parsers: Parsers;
  metainfo_packages: MetainfoPackages;
  codes: Codes;
  normalizers: Normalizers;
  plugin_entry_points?: PluginEntryPoints;
  plugin_packages?: PluginPackages;
  /**
   * General NOMAD statistics
   */
  statistics?: StatisticsModel;
  search_quantities?: SearchQuantities;
  version: Version;
  deployment: Deployment;
  oasis: Oasis;
  git?: Git;
}
export interface CodeInfoModel {
  code_name?: CodeName;
  code_homepage?: CodeHomepage;
}
export interface StatisticsModel {
  n_entries?: NEntries;
  n_uploads?: NUploads;
  n_quantities?: NQuantities;
  n_calculations?: NCalculations;
  n_materials?: NMaterials;
}
