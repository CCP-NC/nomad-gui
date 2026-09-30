import type {SchemaPluginPanelProps} from './SchemaPluginPanel'
import type {PluginPackageInfo} from './usePluginPackageInfo'

/** Tree root that groups the built-in `nomad.*` packages. */
export const NOMAD_ROOT = 'nomad'

/** Stands in for the info endpoint's metadata of the built-in packages. */
const nomadPluginPackage: PluginPackageInfo = {
  name: NOMAD_ROOT,
  description:
    'These schema packages are part of NOMAD itself rather than of an ' +
    'installed plugin. They define the core data model that every entry ' +
    'shares, such as the entry metadata, the results section, and the base ' +
    'sections that plugins and custom schemas build on.',
  repository: 'https://github.com/FAIRmat-NFDI/nomad',
  entry_points: [],
}

/** Props that show the built-in packages in the plugin panel. */
export const nomadPanelProps: SchemaPluginPanelProps = {
  pluginName: NOMAD_ROOT,
  pluginPackage: nomadPluginPackage,
  label: 'built-in',
}
