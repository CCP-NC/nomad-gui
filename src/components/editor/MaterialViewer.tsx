import {
  Box,
  Divider,
  Grid,
  Skeleton,
  Tab,
  Tabs,
  Theme,
  Typography,
} from '@mui/material'
import {styled, useTheme} from '@mui/material/styles'
import {SimpleTreeView, TreeItem, treeItemClasses} from '@mui/x-tree-view'
import {cloneDeep, isEmpty, isNil, merge} from 'lodash-es'
import React, {
  ReactNode,
  Suspense,
  lazy,
  memo,
  useCallback,
  useMemo,
  useState,
} from 'react'

import QuantityEditor from '../../components/editor/QuantityEditor'
import Floatable from '../../legacy/components/visualization/Floatable'
import {MSectionResponse} from '../../models/graphResponseModels'
import useEntry from '../../pages/entry/EntryContext'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'
import StructureArchivePrefetch from '../visualization/StructureArchivePrefetch'
import getStructureAtomsRef from '../visualization/getStructureAtomsRef'

// Keep topology parsing and archive prefetching on the initial route path, but
// load the NGL/Three.js implementation only when a material visualization is
// actually rendered. The archive request can therefore run in parallel with
// downloading and evaluating the WebGL viewer.
const Structure = lazy(() => import('../visualization/Structure'))

type Tab =
  | 'Composition'
  | 'Cell'
  | 'Porosity'
  | 'SBU'
  | 'Symmetry'
  | 'Core-hole'

type TopologyNode = {
  system_id: string
  atoms?: unknown
  atoms_ref?: string
  label?: string
  structural_type?: string
  description?: string
  child_systems?: TopologyNode[]
  parent_system?: TopologyNode
  system_relation?: {
    type: string
  }
  atomic_fraction?: number
  n_elements?: number
  cell?: unknown
  symmetry?: unknown
  largest_cavity_diameter?: number
  pore_limiting_diameter?: number
  accessible_surface_area?: number
  accessible_volume?: number
  void_fraction?: number
  n_of_channels?: number
  n_channels?: number
  sbu_type?: string
  sbu_coordination_number?: number
  active_orbitals?: {
    n_electrons_excited?: number
    degeneracy?: number
    n_quantum_number?: number
    l_quantum_symbol?: string
    ml_quantum_symbol?: string
    ms_quantum_symbol?: string
  }
}

type TopologyMap = {
  [key: string]: TopologyNode
}

type MaterialProps = {
  index: MSectionResponse
  archive?: MSectionResponse
  resolveRef?: (ref: string) => MSectionResponse | undefined
}

const MaterialView: React.FC<MaterialProps> = memo(({index, archive}) => {
  const [topologyTrees, topologyMap] = useMemo(
    () => getTopology(index, archive),
    [index, archive],
  )
  const [selected, setSelected] = useState<string>(topologyTrees[0].system_id)
  const [tab, setTab] = useState<Tab>('Composition')
  const [float, setFloat] = useState<boolean>(false)
  const {index: entryIndex} = useEntry()
  const entry_id = entryIndex.entry_id as string | undefined
  const atomsRef = getStructureAtomsRef(
    selected ? topologyMap[selected] : undefined,
  )

  const handleTabChange = useCallback(
    (event: React.SyntheticEvent, value: Tab) => {
      setTab(value)
    },
    [],
  )

  const handleFloat = useCallback(() => {
    setFloat((old) => !old)
  }, [])

  return (
    <Box sx={{height: '100%', width: '100%'}}>
      {entry_id && atomsRef && (
        <StructureArchivePrefetch
          atomsRef={atomsRef}
          sourceEntryId={entry_id}
        />
      )}
      <Floatable float={float} onFloat={handleFloat}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            width: '100%',
          }}
        >
          <Box sx={{display: 'flex', flex: '1 1 auto', minHeight: 0}}>
            <Box sx={{display: 'flex', flexDirection: 'row', width: '100%'}}>
              <Box sx={{flex: '1 1 50%'}}>
                <Topology
                  topologyTrees={topologyTrees}
                  topologyMap={topologyMap}
                  selected={selected}
                  onSelect={setSelected}
                />
              </Box>
              <Divider orientation='vertical' sx={{mx: 1.5}} />
              <Box sx={{flex: '1 1 50%'}}>
                <Suspense
                  fallback={
                    <Skeleton
                      aria-label='Loading structure viewer'
                      variant='rounded'
                      height='100%'
                    />
                  }
                >
                  <Structure
                    topologyMap={topologyMap}
                    entryId={entry_id}
                    // Only once archive is loaded, the data for 'atoms' and
                    // 'atoms_ref' will be present. Until that we can't load the
                    // visualization as the topology can't tell which system to
                    // load. TODO: Maybe the indices etc. could be stored in ES to
                    // allow the structure to be loaded once metadata is ready?
                    selected={archive ? selected : undefined}
                    onFullscreen={handleFloat}
                  />
                </Suspense>
              </Box>
            </Box>
          </Box>
          <Box sx={{flexGrow: 0, flexShrink: 0, height: '233px'}}>
            <MaterialTabs
              value={tab}
              onChange={handleTabChange}
              node={topologyMap[selected]}
            />
          </Box>
        </Box>
      </Floatable>
    </Box>
  )
})

MaterialView.displayName = 'MaterialView'

type TopologyProps = {
  topologyTrees: TopologyNode[]
  topologyMap: TopologyMap
  selected: string
  onSelect: (selected: string) => void
}

/**
 * Displays the topology in an interactive tree.
 */
const Topology: React.FC<TopologyProps> = memo(
  ({topologyTrees, topologyMap, selected, onSelect}) => {
    const expandedNodes = useMemo(
      () => Object.values(topologyMap).map((node) => node.system_id),
      [topologyMap],
    )
    const [expanded, setExpanded] = useState<string[]>(expandedNodes)
    const description = topologyMap?.[selected]?.description

    const handleToggle = useCallback(
      (
        event: React.SyntheticEvent | null,
        itemId: string,
        isExpanded: boolean,
      ) => {
        event?.stopPropagation() // Prevent expansion from triggering selection as well
        setExpanded((old) =>
          isExpanded ? [...old, itemId] : old.filter((id) => id !== itemId),
        )
      },
      [],
    )

    const handleSelect = useCallback(
      (
        event: React.SyntheticEvent | null,
        itemId: string,
        isSelected: boolean,
      ) => {
        if (isSelected) {
          onSelect(itemId)
        }
      },
      [onSelect],
    )

    return (
      <Box sx={{height: '100%', display: 'flex', flexDirection: 'column'}}>
        <SimpleTreeView
          itemChildrenIndentation={8}
          selectedItems={selected}
          expandedItems={expanded}
          sx={{borderTop: 1, borderColor: 'divider', overflow: 'auto'}}
          expansionTrigger='iconContainer'
          onItemExpansionToggle={handleToggle}
          onItemSelectionToggle={handleSelect}
        >
          {topologyTrees.map((topologyTree) => (
            <TopologyItem
              key={topologyTree.system_id}
              node={topologyTree}
              level={0}
              selected={selected}
            />
          ))}
        </SimpleTreeView>
        <Box sx={{flexGrow: 1}} />
        {description && (
          <Box sx={{p: 1, pb: 0}}>
            <Typography variant='body1'>Description:</Typography>
            <Typography sx={{fontSize: '0.75rem'}}>{description}</Typography>
          </Box>
        )}
      </Box>
    )
  },
)

Topology.displayName = 'Topology'

type TopologyItemProps = {
  node: TopologyNode
  level: number
  selected: string
}

const TopologyTreeItem = styled(TreeItem)(({theme}: {theme?: Theme}) => ({
  [`& .${treeItemClasses.content}`]: {
    borderBottom: `1px solid ${theme?.palette.divider}`,
  },
}))

const TopologyItem: React.FC<TopologyItemProps> = memo(
  ({node, level, selected}) => {
    const theme = useTheme()

    return (
      <TopologyTreeItem
        itemId={node.system_id}
        label={
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              flexDirection: 'column',
              padding: [0.25, 0],
              height: theme.spacing(5),
            }}
          >
            <Typography variant='body1'>{`${node.label}`}</Typography>
            <Typography
              sx={{fontSize: '0.75rem', color: theme.palette.text.secondary}}
            >
              {node.label === 'original'
                ? undefined
                : `${node.structural_type}` +
                  (!isEmpty(node?.child_systems) &&
                  node.structural_type === 'group'
                    ? ` (${[...new Set(node?.child_systems?.map((x) => x.structural_type))].join(', ')})`
                    : '')}
            </Typography>
          </Box>
        }
      >
        {node.child_systems &&
          node.child_systems.map((childNode) => (
            <TopologyItem
              key={childNode.system_id}
              node={childNode}
              level={level + 1}
              selected={selected}
            />
          ))}
      </TopologyTreeItem>
    )
  },
)

TopologyItem.displayName = 'TopologyItem'

type MaterialTabsProps = {
  value: Tab
  onChange: (event: React.SyntheticEvent, value: Tab) => void
  node?: TopologyNode
}

/**
 * Displays the information that is present for a single node within tabs.
 */
const MaterialTabs: React.FC<MaterialTabsProps> = memo(
  ({value, onChange, node}) => {
    const tabMap = useMemo(() => {
      const hasTopology = !isEmpty(node)
      const hasCell = !isEmpty(node?.cell)
      const hasSymmetry = !isEmpty(node?.symmetry)
      const hasPorosity = [
        node?.largest_cavity_diameter,
        node?.pore_limiting_diameter,
        node?.accessible_surface_area,
        node?.accessible_volume,
        node?.void_fraction,
        node?.n_of_channels,
      ].some((x) => !isNil(x))
      const hasSbu = [node?.sbu_type, node?.sbu_coordination_number].some(
        (x) => !isNil(x),
      )
      const hasActiveOrbitals = !isEmpty(node?.active_orbitals)
      const hasCoreHole = hasActiveOrbitals && node?.label === 'Core-hole'
      const tabMap: Record<string, {label: Tab} | false> = {
        composition: hasTopology && {
          label: 'Composition',
        },
        cell: hasCell && {
          label: 'Cell',
        },
        porosity: hasPorosity && {
          label: 'Porosity',
        },
        sbu: hasSbu && {
          label: 'SBU',
        },
        symmetry: hasSymmetry && {
          label: 'Symmetry',
        },
        coreHole: hasCoreHole && {
          label: 'Core-hole',
        },
      }
      return tabMap
    }, [node])

    const finalValue = tabMap[value] ? value : 'composition'
    const topologyId = `results/material/topology/${node?.system_id.split('/').pop()}`

    return (
      <>
        <Tabs
          value={finalValue}
          onChange={onChange}
          indicatorColor='primary'
          textColor='primary'
          variant='scrollable'
          scrollButtons={false}
        >
          {Object.entries(tabMap).map(([key, value]) =>
            value ? <Tab key={key} value={key} {...value} /> : null,
          )}
        </Tabs>
        <MaterialTab selected={finalValue} value='composition'>
          <Grid container spacing={0.5} sx={{padding: 0, width: '100%'}}>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={6}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/chemical_formula_hill`,
                }}
              />
            </Grid>
            <Grid size={6}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/chemical_formula_iupac`,
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/structural_type`,
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{type: 'quantity', property: `${topologyId}/label`}}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/material_id`,
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={6}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/elements`,
                  direction: 'horizontal',
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/n_elements`,
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{type: 'quantity', property: `${topologyId}/n_atoms`}}
              />
            </Grid>
          </Grid>
        </MaterialTab>
        <MaterialTab selected={finalValue} value='porosity'>
          <Grid container spacing={0.5} sx={{padding: 0, width: '100%'}}>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/largest_cavity_diameter`,
                  displayUnit: 'angstrom',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/pore_limiting_diameter`,
                  displayUnit: 'angstrom',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/largest_included_sphere_along_free_sphere_path`,
                  displayUnit: 'angstrom',
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/accessible_surface_area`,
                  displayUnit: 'angstrom^2',
                }}
              />
            </Grid>
            <Grid size={8}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/accessible_volume`,
                  displayUnit: 'angstrom^3',
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/void_fraction`,
                }}
              />
            </Grid>
            <Grid size={8}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/n_channels`,
                }}
              />
            </Grid>
          </Grid>
        </MaterialTab>
        <MaterialTab selected={finalValue} value='sbu'>
          <Grid container spacing={0.5} sx={{padding: 0, width: '100%'}}>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={6}>
              <QuantityEditor
                layout={{type: 'quantity', property: `${topologyId}/sbu_type`}}
              />
            </Grid>
            <Grid size={6}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/sbu_coordination_number`,
                }}
              />
            </Grid>
          </Grid>
        </MaterialTab>
        <MaterialTab selected={finalValue} value='cell'>
          <Grid container spacing={0.5} sx={{padding: 0, width: '100%'}}>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/a`,
                  displayUnit: 'angstrom',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/b`,
                  displayUnit: 'angstrom',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/c`,
                  displayUnit: 'angstrom',
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/alpha`,
                  displayUnit: 'degree',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/beta`,
                  displayUnit: 'degree',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/gamma`,
                  displayUnit: 'degree',
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/volume`,
                  displayUnit: 'angstrom^3',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/mass_density`,
                  displayUnit: 'kg/m^3',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/cell/atomic_density`,
                  displayUnit: 'angstrom^-3',
                }}
              />
            </Grid>
          </Grid>
        </MaterialTab>
        <MaterialTab selected={finalValue} value='symmetry'>
          <Grid container spacing={0.5} sx={{padding: 0, width: '100%'}}>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/crystal_system`,
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/bravais_lattice`,
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/strukturbericht_designation`,
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/space_group_symbol`,
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/space_group_number`,
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/point_group`,
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/hall_number`,
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/hall_symbol`,
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={6}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/prototype_name`,
                }}
              />
            </Grid>
            <Grid size={6}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/symmetry/prototype_label_aflow`,
                }}
              />
            </Grid>
          </Grid>
        </MaterialTab>
        <MaterialTab selected={finalValue} value='coreHole'>
          <Grid container spacing={0.5} sx={{padding: 0, width: '100%'}}>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{type: 'quantity', property: `${topologyId}/elements`}}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/active_orbitals/n_electrons_excited`,
                  label: 'excited electrons',
                }}
              />
            </Grid>
            <Grid size={4}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/active_orbitals/degeneracy`,
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/active_orbitals/n_quantum_number`,
                  label: 'n',
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/active_orbitals/l_quantum_symbol`,
                  label: 'l',
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/active_orbitals/ml_quantum_symbol`,
                  label: 'ml',
                }}
              />
            </Grid>
            <Grid size={3}>
              <QuantityEditor
                layout={{
                  type: 'quantity',
                  property: `${topologyId}/active_orbitals/ms_quantum_symbol`,
                  label: 'spin',
                }}
              />
            </Grid>
          </Grid>
        </MaterialTab>
      </>
    )
  },
) // TODO: Add a cell for the total charge? Or keep it for the composition? + Add j and m_j (which are numerical arrays)

MaterialTabs.displayName = 'MaterialTabs'

type MaterialTabProps = {
  selected: string
  value: string
  children: ReactNode
}

const MaterialTab: React.FC<MaterialTabProps> = memo(
  ({selected, value, children}) => {
    return (
      <div
        role='tabpanel'
        hidden={selected !== value}
        id={`full-width-tabpanel-${value}`}
        aria-labelledby={`full-width-tab-${value}`}
      >
        {children}
      </div>
    )
  },
)

MaterialTab.displayName = 'MaterialTab'

/**
 * Retrieves the topology for a calculation given the index and archive.
 *
 * @param {object} index
 * @param {object} archive
 *
 * @return {[TopologyNode[], TopologyMap]} If the given structure cannot be converted,
 * returns an empty object.
 */
function getTopology(
  index: MSectionResponse,
  archive?: MSectionResponse,
): [TopologyNode[], TopologyMap] {
  // If topology is explicitly stored, use it.
  let topology: TopologyNode[] = []

  if (
    ((index?.results as MSectionResponse)?.material as MSectionResponse)
      ?.topology
  ) {
    const indexTopology = cloneDeep(
      ((index?.results as MSectionResponse)?.material as MSectionResponse)
        ?.topology,
    ) as TopologyNode[]
    const archiveTopology = (
      (archive?.results as MSectionResponse)?.material as MSectionResponse
    )?.topology as TopologyNode[]
    topology = merge(indexTopology, archiveTopology)
  }

  // Create topology map
  const topologyMap = Object.fromEntries(
    topology.map((top) => [top.system_id, top]),
  )

  // Create topology tree by finding the root node and then recursively
  // replacing its children with the actual child instances.
  const roots = topology.filter((top) => isNil(top.parent_system))
  const traverse = (node: TopologyNode) => {
    if (!isEmpty(node?.child_systems)) {
      node.child_systems = node?.child_systems?.map(
        (id) => topologyMap[id as unknown as string],
      )
      node?.child_systems?.forEach((child) => traverse(child))
    }
  }
  for (const root of roots) {
    traverse(root)
  }

  // Simplify the view if there is only one subsystem that covers everything.
  for (const root of roots) {
    if (root?.child_systems?.length === 1) {
      const child = root.child_systems[0]
      if (
        child.atomic_fraction === 1 &&
        child?.system_relation?.type === 'subsystem'
      ) {
        child.parent_system = root
        root.child_systems = child.child_systems
      }
    }
  }

  return [roots, topologyMap]
}

export type Material = AbstractItem & {
  type: 'material'
}

export default function MaterialViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty('')

  const index = useMemo(() => {
    return {
      ...(archive as MSectionResponse),
      ...((archive as MSectionResponse)?.metadata || {}),
    }
  }, [archive])

  if (loading) return null

  return (
    <MaterialView
      index={index}
      archive={archive as MSectionResponse}
      resolveRef={resolveRef}
    />
  )
}
