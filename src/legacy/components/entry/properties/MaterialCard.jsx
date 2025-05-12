/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import React, { useCallback, useState, useMemo } from 'react'
import PropTypes from 'prop-types'
import { isEmpty, isNil, merge, cloneDeep } from 'lodash'
import { PropertyCard } from './PropertyCard'
import { Box, Tab, Tabs, Typography } from '@mui/material'
import { makeStyles, useTheme, styled } from '@mui/styles'
import Structure from '../../visualization/Structure'
import Floatable from '../../visualization/Floatable'
import { SimpleTreeView, TreeItem, treeItemClasses } from '@mui/x-tree-view'
import { QuantityTable, QuantityRow, QuantityCell } from '../../Quantity'
import useRouteData from "../../../../components/routing/useRouteData"
import entryRoute from "../../../../pages/entry/entryRoute"
import { appEntryRoute } from '../../../../pages/apps/appsRoute'

const nElementMap = {
  1: 'unary',
  2: 'binary',
  3: 'ternary',
  4: 'quaternary',
  5: 'quinary',
  6: 'sexinary',
  7: 'septenary',
  8: 'octanary',
  9: 'nonary',
  10: 'decimary'
}

/**
 * Displays information about the material and it's structure.
 */
const useMaterialCardStyles = makeStyles((theme) => ({
  card: {
    height: '100%',
    width: '100%'
  }
}))

const MaterialCard = React.memo(({index, archive, resolveRef}) => {
  const styles = useMaterialCardStyles()
  const [topologyTrees, topologyMap] = useMemo(() => getTopology(index, archive), [index, archive])
  const [selected, setSelected] = useState(topologyTrees[0].system_id)
  const [tab, setTab] = useState('composition')
  const [float, setFloat] = useState(false)
  const {entry_id} = useRouteData(entryRoute, appEntryRoute)

  const handleTabChange = useCallback((event, value) => {
    setTab(value)
  }, [])

  const handleFloat = useCallback(() => {
    setFloat(old => !old)
  }, [])

  return <Box sx={{height: '700px'}}>
    <PropertyCard title="Material" className={styles.card}>
      <Floatable float={float} onFloat={handleFloat}>
        <Box display="flex" flexDirection="column" height="100%" width="100%">
          <Box display="flex" flex="1 1 auto" minHeight={0}>
            <Box display="flex" flexDirection="row" width="100%">
              <Box flex="1 1 50%">
                <Topology
                  topologyTrees={topologyTrees}
                  topologyMap={topologyMap}
                  selected={selected}
                  onSelect={setSelected}
                />
              </Box>
              <Box flex="0 0 24px"/>
              <Box flex="1 1 50%">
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
              </Box>
            </Box>
          </Box>
          <Box sx={{flexGrow: 0, flexShrink: 0, height: '222.75px'}}>
            <MaterialTabs value={tab} onChange={handleTabChange} node={topologyMap[selected]} />
          </Box>
        </Box>
      </Floatable>
    </PropertyCard>
  </Box>
})

MaterialCard.propTypes = {
  index: PropTypes.object.isRequired,
  archive: PropTypes.object,
  resolveRef: PropTypes.func
}
const useTopologyStyles = makeStyles((theme) => ({
  root: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column'
  },
  tree: {
    borderTop: `1px solid ${theme.palette.divider}`,
    overflow: 'auto'
  },
  spacer: {
    flexGrow: 1
  }
}))

/**
 * Displays the topology in an interactive tree.
 */
const Topology = React.memo(({topologyTrees, topologyMap, selected, onSelect}) => {
  const styles = useTopologyStyles()
  const expandedNodes = useMemo(() => Object.values(topologyMap).map(node => node.system_id), [topologyMap])
  const [expanded, setExpanded] = useState(expandedNodes)
  const description = topologyMap?.[selected].description

  const handleToggle = useCallback((event, itemId, isExpanded) => {
    event.stopPropagation() // Prevent expansion from triggering selection as well
    setExpanded((old) =>
      isExpanded ? [...old, itemId] : old.filter((id) => id !== itemId)
    )
  }, [])

  const handleSelect = useCallback((event, itemId, isSelected) => {
    if (isSelected) {
      onSelect(itemId)
    }
  }, [onSelect])

  return <div className={styles.root}>
    <SimpleTreeView
      itemChildrenIndentation={8}
      selectedItems={selected}
      expandedItems={expanded}
      className={styles.tree}
      expansionTrigger='iconContainer'
      onItemExpansionToggle={handleToggle}
      onItemSelectionToggle={handleSelect}
    >
      {topologyTrees.map(topologyTree =>
        <TopologyItem key={topologyTree.system_id} node={topologyTree} level={0} selected={selected}/>
      )}
    </SimpleTreeView>
    <div className={styles.spacer} />
    {description && <Box padding={1} paddingBottom={0}>
      <Typography variant="body1">Description:</Typography>
      <Typography variant="caption" >{description}</Typography>
    </Box>}
  </div>
})
Topology.propTypes = {
  topologyTrees: PropTypes.array,
  topologyMap: PropTypes.object,
  selected: PropTypes.string,
  onSelect: PropTypes.func
}

const TopologyTreeItem = styled(TreeItem)((props) => ({
  [`& .${treeItemClasses.content}`]: {
    borderBottom: `1px solid ${props.theme.palette.divider}`,
  }
}))

const TopologyItem = React.memo(({node, level, selected}) => {
  const theme = useTheme()

  return <TopologyTreeItem
    itemId={node.system_id}
    label={
      <Box sx={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        flexDirection: 'column',
        padding: [0.25, 0],
        height: theme.spacing(5)
      }}>
        <Typography variant="body1">
          {`${node.label}`}
        </Typography>
        <Typography variant="caption" sx={{fontSize: '0.75rem', color: theme.palette.text.secondary}}>
          {node.label === 'original'
            ? undefined
            : `${node.structural_type}` + (!isEmpty(node?.child_systems) && node.structural_type === 'group'
              ? ` (${[...new Set(node.child_systems.map(x => x.structural_type))].join(', ')})`
              : ''
          )}
        </Typography>
      </Box>
    }
  >
    {node.child_systems && node.child_systems.map(node => {
      return <TopologyItem key={node.system_id} node={node} level={level + 1} selected={selected}/>
    })}
  </TopologyTreeItem>
})
TopologyItem.propTypes = {
  node: PropTypes.object,
  level: PropTypes.number,
  selected: PropTypes.string
}

/**
 * Displays the information that is present for a single node within tabs.
 */
const MaterialTabs = React.memo(({value, onChange, node}) => {
  const nElems = node?.n_elements
  const nElemsLabel = nElementMap[nElems]
  const n_elements = `${nElems}${nElemsLabel ? ` (${nElemsLabel})` : ''}`
  const tabMap = useMemo(() => {
    const hasTopology = !isEmpty(node)
    const hasCell = !isEmpty(node?.cell)
    const hasSymmetry = !isEmpty(node?.symmetry)
    const hasPorosity = [
      node.largest_cavity_diameter,
      node.pore_limiting_diameter,
      node.accessible_surface_area,
      node.accessible_volume,
      node.void_fraction,
      node.n_of_channels
    ].some(x => !isNil(x))
    const hasSbu = [
      node.sbu_type,
      node.sbu_coordination_number
    ].some(x => !isNil(x))
    const hasActiveOrbitals = !isEmpty(node?.active_orbitals)
    const hasCoreHole = hasActiveOrbitals && node?.label === 'core-hole'
    const tabMap = {
      composition: hasTopology && {
        label: 'Composition'
      },
      cell: hasCell && {
        label: 'Cell'
      },
      porosity: hasPorosity && {
        label: 'Porosity'
      },
      sbu: hasSbu && {
        label: 'SBU'
      },
      symmetry: hasSymmetry && {
        label: 'Symmetry'
      },
      coreHole: hasCoreHole && {
        label: 'Core-hole'
      }
    }
    return tabMap
  }, [node])

  const finalValue = tabMap[value] ? value : 'composition'

  return <>
    <Tabs
      value={finalValue}
      onChange={onChange}
      indicatorColor="primary"
      textColor="primary"
      variant="scrollable"
      scrollButtons={false}
    >
      {Object.entries(tabMap).map(([key, value]) => value ? <Tab key={key} value={key} {...value}/> : null)}
    </Tabs>
    <MaterialTab selected={finalValue} value="composition">
      <QuantityTable fixed>
        <QuantityRow>
          <QuantityCell value={node?.chemical_formula_hill} quantity="results.material.topology.chemical_formula_hill"/>
          <QuantityCell value={node?.chemical_formula_iupac} quantity="results.material.topology.chemical_formula_iupac"/>
          <QuantityCell dummy/>
        </QuantityRow>
        <QuantityRow>
          <QuantityCell value={node?.structural_type} quantity="results.material.topology.structural_type"/>
          <QuantityCell value={node?.label} quantity="results.material.topology.label"/>
          <QuantityCell value={node?.material_id} quantity="results.material.topology.material_id"/>
        </QuantityRow>
        <QuantityRow>
          <QuantityCell value={node?.elements} quantity="results.material.topology.elements"/>
          <QuantityCell
            quantity="results.material.topology.n_elements"
            value={n_elements}
            format={false}
          />
          <QuantityCell value={node?.n_atoms} quantity="results.material.topology.n_atoms"/>
        </QuantityRow>
      </QuantityTable>
    </MaterialTab>
    <MaterialTab selected={finalValue} value="porosity">
      <QuantityTable fixed>
        <QuantityRow>
          <QuantityCell value={node?.largest_cavity_diameter} label="LCD" quantity="results.material.topology.largest_cavity_diameter"/>
          <QuantityCell value={node?.pore_limiting_diameter} label="PLD" quantity="results.material.topology.pore_limiting_diameter"/>
          <QuantityCell value={node?.largest_included_sphere_along_free_sphere_path} label="LFPD" quantity="results.material.topology.largest_included_sphere_along_free_sphere_path"/>
        </QuantityRow>
        <QuantityRow>
          <QuantityCell value={node?.accessible_surface_area} label="ASA" quantity="results.material.topology.accessible_surface_area"/>
          <QuantityCell value={node?.accessible_volume} colSpan={2} label="AV" quantity="results.material.topology.accessible_volume"/>
        </QuantityRow>
        <QuantityRow>
          <QuantityCell value={node?.void_fraction} quantity="results.material.topology.void_fraction"/>
          <QuantityCell value={node?.n_channels} colSpan={2} quantity="results.material.topology.n_channels"/>
        </QuantityRow>
      </QuantityTable>
    </MaterialTab>
    <MaterialTab selected={finalValue} value="sbu">
      <QuantityTable fixed>
        <QuantityRow>
        <QuantityCell value={node?.sbu_coordination_number} quantity="results.material.topology.sbu_coordination_number"/>
        <QuantityCell value={node?.sbu_type} quantity="results.material.topology.sbu_type"/>
        </QuantityRow>
      </QuantityTable>
    </MaterialTab>
    <MaterialTab selected={finalValue} value="cell">
      <QuantityTable fixed>
        <QuantityRow>
          <QuantityCell value={node?.cell?.a} quantity="results.material.topology.cell.a"/>
          <QuantityCell value={node?.cell?.b} quantity="results.material.topology.cell.b"/>
          <QuantityCell value={node?.cell?.c} quantity="results.material.topology.cell.c"/>
        </QuantityRow>
        <QuantityRow>
          <QuantityCell value={node?.cell?.alpha} quantity="results.material.topology.cell.alpha"/>
          <QuantityCell value={node?.cell?.beta} quantity="results.material.topology.cell.beta"/>
          <QuantityCell value={node?.cell?.gamma} quantity="results.material.topology.cell.gamma"/>
        </QuantityRow>
        <QuantityRow>
          <QuantityCell value={node?.cell?.volume} quantity="results.material.topology.cell.volume"/>
          <QuantityCell value={node?.cell?.mass_density} quantity="results.material.topology.cell.mass_density"/>
          <QuantityCell value={node?.cell?.atomic_density} quantity="results.material.topology.cell.atomic_density"/>
        </QuantityRow>
      </QuantityTable>
    </MaterialTab>
    <MaterialTab selected={finalValue} value="symmetry">
      <QuantityTable>
        <QuantityRow>
          <QuantityCell value={node?.symmetry?.crystal_system} quantity="results.material.topology.symmetry.crystal_system"/>
          <QuantityCell value={node?.symmetry?.bravais_lattice} quantity="results.material.topology.symmetry.bravais_lattice"/>
          <QuantityCell value={node?.symmetry?.strukturbericht_designation} quantity="results.material.topology.symmetry.strukturbericht_designation"/>
          <QuantityCell value={node?.symmetry?.space_group_symbol} quantity="results.material.topology.symmetry.space_group_symbol"/>
        </QuantityRow>
        <QuantityRow>
          <QuantityCell value={node?.symmetry?.space_group_number} quantity="results.material.topology.symmetry.space_group_number"/>
          <QuantityCell value={node?.symmetry?.point_group} quantity="results.material.topology.symmetry.point_group"/>
          <QuantityCell value={node?.symmetry?.hall_number} quantity="results.material.topology.symmetry.hall_number"/>
          <QuantityCell value={node?.symmetry?.hall_symbol} quantity="results.material.topology.symmetry.hall_symbol"/>
        </QuantityRow>
        <QuantityRow>
          <QuantityCell value={node?.symmetry?.prototype_name} quantity="results.material.topology.symmetry.prototype_name"/>
          <QuantityCell value={node?.symmetry?.prototype_label_aflow} quantity="results.material.topology.symmetry.prototype_label_aflow"/>
        </QuantityRow>
      </QuantityTable>
    </MaterialTab>
    <MaterialTab selected={finalValue} value="coreHole">
      <QuantityTable>
        <QuantityRow>
          <QuantityCell value={node?.elements} quantity="results.material.topology.elements"/>
          <QuantityCell
            value={node?.active_orbitals?.n_electrons_excited}
            quantity="results.material.topology.active_orbitals.n_electrons_excited"
            label="excited electrons"
            hideIfUnavailable={true}
          />
          <QuantityCell
            value={node?.active_orbitals?.degeneracy}
            quantity="results.material.topology.active_orbitals.degeneracy"
            hideIfUnavailable={true}
          />
        </QuantityRow>
        <QuantityRow>
          <QuantityCell
            value={node?.active_orbitals?.n_quantum_number}
            quantity="results.material.topology.active_orbitals.n_quantum_number"
            label="n"
            hideIfUnavailable={true}
          />
          <QuantityCell
              value={node?.active_orbitals?.l_quantum_symbol}
              quantity="results.material.topology.active_orbitals.l_quantum_symbol"
              label="l"
              hideIfUnavailable={true}
            />
          <QuantityCell
              value={node?.active_orbitals?.ml_quantum_symbol}
              quantity="results.material.topology.active_orbitals.ml_quantum_symbol"
              label="ml"
              hideIfUnavailable={true}
            />
          <QuantityCell
              value={node?.active_orbitals?.ms_quantum_symbol}
              quantity="results.material.topology.active_orbitals.ms_quantum_symbol"
              label="Spin"
              hideIfUnavailable={true}
            />
        </QuantityRow>
      </QuantityTable>
    </MaterialTab>
</>
}) // TODO: Add a cell for the total charge? Or keep it for the composition? + Add j and m_j (which are numerical arrays)
MaterialTabs.propTypes = {
  node: PropTypes.object,
  value: PropTypes.any,
  onChange: PropTypes.func
}

const MaterialTab = React.memo(({selected, value, children}) => {
  return <div
    role="tabpanel"
    hidden={selected !== value}
    id={`full-width-tabpanel-${value}`}
    aria-labelledby={`full-width-tab-${value}`}
  >
    {children}
  </div>
})
MaterialTab.propTypes = {
  selected: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  children: PropTypes.node
}

export default MaterialCard

/**
 * Retrieves the topology for a calculation given the index and archive.
 *
 * @param {object} index
 * @param {object} archive
 *
 * @return {undefined|object} If the given structure cannot be converted,
 * returns an empty object.
 */
export function getTopology(index, archive) {
  // If topology is explicitly stored, use it.
  let topology
  if (index?.results?.material?.topology) {
    topology = merge(
      cloneDeep(index?.results?.material?.topology),
      archive?.results?.material?.topology
    )
  }

  // Create topology map
  const topologyMap = Object.fromEntries(topology.map(top => ([top.system_id, top])))

  // Create topology tree by finding the root node and then recursively
  // replacing its children with the actual child instances.
  const roots = topology.filter(top => isNil(top.parent_system))
  const traverse = (node) => {
    if (!isEmpty(node?.child_systems)) {
      node.child_systems = node.child_systems.map(id => topologyMap[id])
      node.child_systems.forEach(child => traverse(child))
    }
  }
  for (const root of roots) {
    traverse(root)
  }

  // Simplify the view if there is only one subsystem that covers everything.
  for (const root of roots) {
    if (root?.child_systems?.length === 1) {
      const child = root.child_systems[0]
      if (child.atomic_fraction === 1 && child?.system_relation?.type === 'subsystem') {
        child.parent_system = root
        root.child_systems = child.child_systems
      }
    }
  }

  return [roots, topologyMap]
}
