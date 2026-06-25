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
import {Theme} from '@mui/material'
import {useTheme} from '@mui/material/styles'
import {useQueryClient} from '@tanstack/react-query'
import {hsl} from 'chroma-js'
import {get, isEqual, isNil, range} from 'lodash-es'
import {
  ColormakerRegistry,
  Structure as NGLStructure,
  StructureComponent as NGLStructureComponent,
  RepresentationElement,
  Stage,
  Vector3,
} from 'ngl'
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {useResizeDetector} from 'react-resize-detector'
import * as THREE from 'three'

import {getArchiveByRequiredOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {withErrorHandler} from '../../legacy/components/ErrorHandler'
import StructureBase from '../../legacy/components/visualization/StructureBase'
import StructureBuilder from '../../legacy/components/visualization/StructureBuilder'
import {elementData} from '../../legacy/elementData'
import {useAsyncError} from '../../legacy/hooks'
import {download, parseNomadUrl, scale} from '../../legacy/utils'
import {wrapModes} from '../buttons/wrapModes'

type Atoms = {
  positions: number[][]
  species?: number[]
  lattice_vectors?: number[][]
  periodic?: boolean[]
}

type AtomParameter = {
  atom_number?: number
  label?: string
  mass?: number
}

type TopologyNode = {
  system_id: string
  parent_system?: string | TopologyNode
  child_systems?: TopologyNode[]
  structural_type?: string
  label?: string
  atoms?: Atoms
  atoms_ref?: string
  indices?: number[] | number[][]
  n_atoms?: number
  cell?: {a?: unknown; b?: unknown; c?: unknown}
}

type TopologyMap = Record<string, TopologyNode>

type Species = {label: string; radius: number; color: number}
type SpeciesMap = Record<string, Species>
type SpeciesDisplay = {label: string; radius: number; color: string}

type Representation = {
  bonds: RepresentationElement
  atoms: RepresentationElement
  sele: string
  indices: number[]
  species: SpeciesDisplay[]
  wrapMode: string
  posCart?: THREE.Vector3[]
  posWrap?: THREE.Vector3[]
  posUnwrap?: THREE.Vector3[]
}

type StructureComponent = NGLStructureComponent & {
  unitCell?: THREE.Object3D
  latticeConstants?: THREE.Group
  cartToFrac?: THREE.Matrix4
  fracToCart?: THREE.Matrix4
  basis?: THREE.Vector3[]
  pbc?: boolean[]
}

type LatticeConstantOptions = {
  font: string
  size: number
  stroke: {width: number; color: string}
  a: AxisOption
  b: AxisOption
  c: AxisOption
  alpha: AxisOption
  beta: AxisOption
  gamma: AxisOption
}

type AxisOption = {
  enabled?: boolean
  color: string
  label: string
  font?: string
  size?: number
  stroke?: {width?: number; color?: string}
}

type StructureProps = {
  topologyMap?: Record<string, unknown>
  entryId?: string
  selected?: string
  sizeLimit?: number
  onFullscreen?: () => void
  [key: string]: unknown
}

const Structure = React.memo<StructureProps>(
  ({
    topologyMap: topologyMapProp,
    entryId,
    selected,
    sizeLimit = 40000,
    onFullscreen,
    ...rest
  }) => {
    const topologyMap = topologyMapProp as TopologyMap | undefined
    const theme = useTheme()
    const {
      height,
      width,
      ref: canvasParentRef,
    } = useResizeDetector<HTMLDivElement>()
    const [species, setSpecies] = useState<SpeciesDisplay[] | undefined>()
    const [loading, setLoading] = useState<boolean>(true)
    const [prompt, setPrompt] = useState<string | undefined>()
    const [accepted, setAccepted] = useState<boolean>(false)
    const [noData, setNoData] = useState<boolean>(false)
    const [ready, setReady] = useState<boolean>(false)
    const [showBonds, setShowBonds] = useState<boolean>(true)
    const [showCell, setShowCell] = useState<boolean>(true)
    const [showLatticeConstants, setShowLatticeConstants] =
      useState<boolean>(true)
    const [disableShowLatticeConstants, setDisableShowLatticeContants] =
      useState<boolean>(true)
    const [wrapMode, setWrapMode] = useState<string>(wrapModes.wrap.key)
    const [disableWrapMode, setDisableWrapMode] = useState<boolean>(false)
    const [disableShowCell, setDisableShowCell] = useState<boolean>(false)
    const [disableShowBonds, setDisableShowBonds] = useState<boolean>(false)
    const stageRef = useRef<Stage | null>(null)
    const viewerRef = useRef<Stage['viewer'] | null>(null)
    const componentsRef = useRef<Record<string, StructureComponent>>({})
    const componentRef = useRef<StructureComponent | null>(null)
    const canvasRef = useRef<HTMLDivElement | null>(null)
    const alignmentRef = useRef<[string, string][] | null>(null)
    const rotationsRef = useRef<number[][] | null>(null)
    const representationMap = useRef<Record<string, Representation>>({})
    const representationRef = useRef<Representation | null>(null)
    const selectionRef = useRef<string | null>(null)
    const api = useApi()
    const queryClient = useQueryClient()
    const asyncError = useAsyncError()
    const path = getStructure(selected, entryId, topologyMap)
    const system = selected ? topologyMap?.[selected] : undefined
    const nAtomsAccepted = useRef<number>(0)
    const componentKey = `${entryId}/${path}`

    // Fetch the number of atoms
    const nAtoms = useMemo(() => {
      const nAtoms = selected ? topologyMap?.[selected]?.n_atoms : undefined
      if (nAtoms !== undefined && nAtoms > 500) {
        setShowBonds(false)
        setDisableShowBonds(true)
      }
      if (
        nAtoms !== undefined &&
        nAtoms > sizeLimit &&
        nAtoms > nAtomsAccepted.current
      ) {
        setPrompt(
          `Visualization is by default disabled for systems with more than ${sizeLimit} ` +
            `atoms. Do you wish to enable visualization for this system with ${nAtoms} atoms?`,
        )
        setAccepted(false)
      } else {
        setPrompt(undefined)
        setAccepted(true)
      }
      return nAtoms
    }, [sizeLimit, topologyMap, selected])

    // Forces a three.js render
    const render = useCallback(() => {
      viewerRef.current?.render()
    }, [])

    // Toggles bond visiblity on all representations
    const handleAccept = useCallback(() => {
      if (nAtoms !== undefined) {
        nAtomsAccepted.current = nAtoms
      }
      setAccepted(true)
      setPrompt(undefined)
    }, [nAtoms])

    // Toggles bond visiblity on all representations
    const handleShowBonds = useCallback((value: boolean) => {
      setShowBonds(value)
      for (const repr of Object.values(representationMap.current)) {
        repr.bonds.setVisibility(value)
      }
    }, [])

    // Toggles cell visibility on all components
    const handleShowCell = useCallback(
      (value: boolean, updateState?: boolean) => {
        if (updateState) setShowCell(value)
        for (const component of Object.values(componentsRef.current)) {
          const unitCell = component.unitCell
          if (unitCell) unitCell.visible = value
        }
        render()
      },
      [render],
    )

    // Toggles latticeConstant visibility on all components
    const handleShowLatticeConstants = useCallback(
      (value: boolean, updateState?: boolean) => {
        if (updateState) setShowLatticeConstants(value)
        for (const component of Object.values(componentsRef.current)) {
          const latticeConstants = component.latticeConstants
          if (latticeConstants) latticeConstants.visible = value
        }
        render()
      },
      [render],
    )

    // Toggles position wrapping on all components
    const handleWrapModeChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        setWrapMode(event.target.value)
        if (representationRef.current) {
          representationRef.current.wrapMode = event.target.value
          if (componentRef.current) {
            wrapRepresentation(componentRef.current, representationRef.current)
            componentRef.current.autoView(selectionRef.current ?? undefined)
          }
        }
      },
      [],
    )

    // Resets the rotation
    const resetRotation = useCallback(() => {
      const rotations = rotationsRef.current
      const alignment = alignmentRef.current
      const component = componentRef.current
      if (!component) return
      const basis = component.basis

      // Reset the control orientation
      component.stage.viewerControls.orient(new THREE.Matrix4())

      // Get quaternion that aligns the lattice vectors
      const quaternion = basis
        ? getAlignment(alignment ?? undefined, {
            a: basis[0],
            b: basis[1],
            c: basis[2],
          })
        : new THREE.Quaternion()

      // Apply additional rotations to quaternion
      if (quaternion && rotations) {
        for (const rotation of rotations) {
          const quaternionRotate = new THREE.Quaternion()
          quaternionRotate.setFromEuler(
            new THREE.Euler(
              ...(rotation.map((r) => (-r / 180) * Math.PI) as [
                number,
                number,
                number,
              ]),
            ),
          )
          quaternion.premultiply(quaternionRotate)
        }
        component.setRotation(quaternion)
      }
    }, [])

    // Resets the translation and zoom
    const resetTranslationAndZoom = useCallback(() => {
      componentRef.current?.autoView(selectionRef.current ?? undefined)
      // Autoview does not work nicely for single atoms: here we zoom back manually
      if (representationRef?.current?.indices?.length === 1) {
        componentRef.current?.stage.viewerControls.zoom(-35)
      }
    }, [])

    // Resets rotation, translation and zoom
    const handleReset = useCallback(() => {
      resetRotation()
      resetTranslationAndZoom()
    }, [resetRotation, resetTranslationAndZoom])

    // Resizes the canvas to fit current parent
    const handleResize = useCallback(
      (width?: number, height?: number) => {
        if (!canvasRef.current) return
        canvasRef.current.style.width = `${width}px`
        canvasRef.current.style.height = `${height}px`
        stageRef?.current?.handleResize()
        resetTranslationAndZoom()
      },
      [resetTranslationAndZoom],
    )

    // Whenever the canvas parent size changes, resize the WebGL canvas.
    useLayoutEffect(() => {
      handleResize(width, height)
    }, [width, height, handleResize])

    const handleFullscreen = useCallback(() => {
      if (onFullscreen) onFullscreen()
    }, [onFullscreen])

    const handleTakeScreenshot = useCallback(async (name: string) => {
      if (!stageRef.current) return
      const imgData = await stageRef.current.makeImage()
      try {
        download(name + '.png', imgData)
      } catch {
        // ignore
      }
    }, [])

    // Initialize the viewer
    useEffect(() => {
      const drawDistance = 1000
      if (!canvasRef.current) return
      canvasRef.current.style.width = `${width}px`
      canvasRef.current.style.height = `${height}px`
      const stage = new Stage(canvasRef.current, {
        backgroundColor: theme.palette.background.default,
        cameraType: 'orthographic',
        clipNear: 0,
        clipFar: drawDistance,
        clipDist: 0,
        zoomSpeed: 5,
        fogNear: 0,
        fogFar: drawDistance,
      })
      stageRef.current = stage
      viewerRef.current = stage.viewer
      // The stage is not updated the theme changes: colours are updated in the next useEffect
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Handle theme changes in the visualization
    useEffect(() => {
      setStageTheme(stageRef.current ?? undefined, theme)
      setCellTheme(componentRef.current?.unitCell, theme)
      setLatticeConstantsTheme(componentRef.current?.latticeConstants, theme)
    }, [theme])

    /**
     * Used to asynchronously load a new component to the NGL viewer. Since
     * loading the structure is a long-taking operation, running this function
     * later in the event queue allows the component to perform state updates
     * (e.g. loading placeholder) while the viewer is loading.
     */
    const loadComponent = useCallback(
      async (
        system: TopologyNode,
        entryId: string,
        componentKey: string,
        topologyMap: TopologyMap,
      ) => {
        // Load the structure if not already cached
        let component: StructureComponent | undefined =
          componentsRef.current[componentKey]
        let root: TopologyNode | undefined
        if (!component) {
          // Create the required archive API query to get the full system section.
          let atoms: Atoms | undefined
          let atomParameters: AtomParameter[] | undefined
          if (system?.atoms_ref) {
            // The reference might point to some other entry. Here the final entry
            // id is resolved.
            const parsedInfo = await parseNomadUrl(system.atoms_ref)
            const finalEntryId = parsedInfo.entryId || entryId

            // Build the required dictionary for the archive query
            const required: Record<string, unknown> = {}
            let current: Record<string, unknown> = required
            const parts: string[] = parsedInfo.path?.split('/') || []
            for (let i = 1; i < parts.length; i++) {
              let part = parts[i]
              if (!isNaN(parts[i + 1] as unknown as number)) {
                part = `${part}[${parts[i + 1]}]`
                i++ // Skip the next part as it is already used
              }
              current[part] = i === parts.length - 1 ? '*' : {}
              current = current[part] as Record<string, unknown>
            }

            // Also request the atom parameters. TODO: It is assumed that there is
            // only one set of atom parameters. A better solution would be to store
            // a reference to the atom parameters in the system.
            if (required['run[0]']) {
              ;(required['run[0]'] as Record<string, unknown>)['method[0]'] = {
                atom_parameters: '*',
              }
            }

            // Get the full section from the archive. Going through the
            // QueryClient so the response is cached (short stale time).
            const systemSection = (await queryClient.fetchQuery(
              getArchiveByRequiredOptions(api, finalEntryId, required),
            )) as {data?: {archive?: unknown}}

            // In the response, the original index of the run and system are both 0
            atoms = get(systemSection?.data?.archive, [
              'run',
              0,
              'system',
              0,
              'atoms',
            ]) as Atoms | undefined
            atomParameters = get(systemSection?.data?.archive, [
              'run',
              0,
              'method',
              0,
              'atom_parameters',
            ]) as AtomParameter[] | undefined
          } else if (system.atoms) {
            atoms = system.atoms
          }
          if (!atoms) return
          const positions = scale(atoms.positions, 1e10) as number[][]
          const a =
            atoms?.lattice_vectors?.[0] &&
            new THREE.Vector3().fromArray(
              scale(atoms.lattice_vectors[0], 1e10) as number[],
            )
          const b =
            atoms?.lattice_vectors?.[1] &&
            new THREE.Vector3().fromArray(
              scale(atoms.lattice_vectors[1], 1e10) as number[],
            )
          const c =
            atoms?.lattice_vectors?.[2] &&
            new THREE.Vector3().fromArray(
              scale(atoms.lattice_vectors[2], 1e10) as number[],
            )
          const a_length = a?.length()
          const b_length = b?.length()
          const c_length = c?.length()
          const pbc = atoms?.periodic

          // Create all atoms
          const structure = new NGLStructure()
          const structureBuilder = new StructureBuilder(structure)
          const atomStore = structure.atomStore
          const atomMap = structure.atomMap
          atomStore.resize(positions.length)
          const [speciesMap, species] = getSpeciesMap(atomParameters, atoms)
          for (let i = 0; i < positions.length; i++) {
            const x = positions[i][0]
            const y = positions[i][1]
            const z = positions[i][2]
            const speciesId = species[i]
            const radius = speciesMap[speciesId].radius
            const label = speciesMap[speciesId].label
            atomStore.x[i] = x
            atomStore.y[i] = y
            atomStore.z[i] = z
            atomStore.serial[i] = i
            atomStore.bfactor[i] = radius
            atomStore.altloc[i] = speciesId as unknown as number
            const typeIndex = atomMap.add(label, speciesId)
            atomStore.atomTypeId[i] = typeIndex
            structureBuilder.addAtom('', '', '', '', '', false, undefined, '')
          }

          structureBuilder.finalize()
          structure.finalizeAtoms()
          ;(atomMap as unknown as {species: SpeciesMap}).species = speciesMap
          component = (await stageRef.current!.addComponentFromObject(
            structure,
          )) as StructureComponent

          // Find the 'root' system for the selected item. The root system contains
          // information about the cell and periodic boundary conditions.
          function getRoot(top: TopologyNode): TopologyNode {
            return (top.atoms_ref || top.atoms) && isNil(top.indices)
              ? top
              : getRoot(topologyMap[top.parent_system as string])
          }
          root = getRoot(system)
          addRepresentation(root)

          // Add a completely custom unit cell and lattice parameter visualization.
          // The objects are added to a dummy 'unitcell' representation that is
          // supported by NGL.
          if (a && b && c) {
            const metaCell = root?.cell

            // Add dummy unit cell data to the structure. This is required for the
            // visualization to work.
            ;(structure as unknown as {unitcell: unknown}).unitcell = {
              getData: () => ({vertex: {}, edge: {}}),
            }
            component.addRepresentation('unitcell', {opacity: 0})

            // If some of the basis vectors are collapsed, we need to create
            // artificial ones for the wrapping
            const collapsed = [a_length === 0, b_length === 0, c_length === 0]
            const valid = [
              metaCell?.a !== undefined,
              metaCell?.b !== undefined,
              metaCell?.c !== undefined,
            ]
            const basis: THREE.Vector3[] = [a, b, c]
            const validBases: THREE.Vector3[] = []
            const invalidBases: number[] = []
            for (let i = 0; i < collapsed.length; ++i) {
              const isCollapsed = collapsed[i]
              if (!isCollapsed) validBases.push(basis[i])
              else invalidBases.push(i)
            }
            if (validBases.length === 2) {
              const newBasis = new THREE.Vector3()
                .crossVectors(validBases[0], validBases[1])
                .normalize()
              basis[invalidBases[0]] = newBasis
            }
            const fracToCart = new THREE.Matrix4().makeBasis(
              basis[0],
              basis[1],
              basis[2],
            )
            const cartToFrac = fracToCart.clone().invert()

            const cell = createCell(
              new THREE.Vector3(),
              basis,
              collapsed,
              theme,
              1,
              0,
              0,
            )
            addObject3DToStage(cell, stageRef.current!)
            const latticeConstants = createLatticeConstants(
              basis,
              pbc ?? [false, false, false],
              collapsed,
              valid,
              {
                font: 'Titillium Web,sans-serif',
                size: 0.7,
                stroke: {width: 0.06, color: '#000'},
                a: {enabled: true, color: '#de6161', label: 'a'},
                b: {enabled: true, color: '#73da4d', label: 'b'},
                c: {enabled: true, color: '#6884c4', label: 'c'},
                alpha: {enabled: true, color: '#ffffff', label: 'α'},
                beta: {enabled: true, color: '#ffffff', label: 'β'},
                gamma: {enabled: true, color: '#ffffff', label: 'γ'},
              },
              theme,
            )
            addObject3DToStage(latticeConstants, stageRef.current!)
            component.unitCell = cell
            component.cartToFrac = cartToFrac
            component.fracToCart = fracToCart
            component.basis = basis
            component.pbc = pbc
            component.latticeConstants = latticeConstants
          }

          // Recursively add a new representation for each child that does not have
          // it's own component
          function addRepresentation(top: TopologyNode) {
            if (!component) return
            const structuralType = top.structural_type
            const isMonomer = structuralType === 'monomer'
            const isMolecule = structuralType === 'molecule'
            const indices: number[] = top.indices
              ? (isMolecule || isMonomer
                  ? (top.indices as number[][])[0]
                  : (top.indices as number[] | number[][])
                ).flat()
              : range(top.n_atoms ?? 0)
            const sele = top.indices ? `@${indices.join(',')}` : 'all'

            // Add representation for the bonds
            const bondRepr = component.addRepresentation('licorice', {
              colorScheme: 'uniform',
              colorValue: 'white',
              bondScale: 1,
              sele,
            })
            // Add representation for the atoms
            const atomRepr = component.addRepresentation('spacefill', {
              radiusType: 'bfactor',
              radiusScale: 0.3,
              color: schemeId,
              sele,
            })
            const reprSpecies: Record<string, SpeciesDisplay> = {}
            for (const index of indices) {
              const speciesId = species[index]
              if (!reprSpecies[speciesId]) {
                reprSpecies[speciesId] = {
                  ...speciesMap[speciesId],
                  color: `#${speciesMap[speciesId].color
                    .toString(16)
                    .padStart(6, '0')}`,
                }
              }
            }
            representationMap.current[top.system_id] = {
              bonds: bondRepr,
              atoms: atomRepr,
              sele: sele,
              indices: indices,
              species: Object.values(reprSpecies),
              wrapMode:
                isMonomer || isMolecule
                  ? wrapModes.unwrap.key
                  : wrapModes.wrap.key,
            }
            for (const child of top.child_systems || []) {
              if (!child.atoms) addRepresentation(child)
            }
          }
        }
        componentRef.current = component
        componentsRef.current[componentKey] = component
      },
      // We do not want this to run when theme changes
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [api, queryClient],
    )

    // This part is separated from the next effect to make sure that these states
    // are always set correctly and not e.g. batched.
    useLayoutEffect(() => {
      if (isNil(path)) {
        setNoData(true)
        setLoading(false)
        setReady(true)
        return
      }

      setNoData(false)
      setReady(false)
      if (isNil(componentsRef.current[componentKey])) {
        setLoading(true)
      }
    }, [componentKey, path])

    // Starts the loading of the component asynchronously
    useEffect(() => {
      if (isNil(path)) return
      if (!accepted) return
      if (!system || !entryId || !topologyMap) return

      loadComponent(system, entryId, componentKey, topologyMap)
        .catch(asyncError)
        .finally(() => {
          setReady(true)
        })
    }, [
      system,
      entryId,
      componentKey,
      path,
      topologyMap,
      accepted,
      loadComponent,
      asyncError,
    ])

    // Visualize the data once it is fully ready
    useEffect(() => {
      if (!ready || !system) return

      // Hide other components and reveal the one we just loaded
      for (const [key, component] of Object.entries(componentsRef.current)) {
        component.setVisibility(key === componentKey)
      }

      // Resolve how the selected topology should be visualized.
      const topSelection = system
      const topParent = system.parent_system
      const structuralType = topSelection.structural_type
      const isMonomer = structuralType === 'monomer'
      const isMolecule = structuralType === 'molecule'
      const isGroup =
        structuralType === 'group' || topSelection.label === 'subsystem'
      const independent =
        topSelection.atoms ||
        (topSelection.atoms_ref && isNil(topSelection.indices)) ||
        isMolecule ||
        isMonomer
      const child_types = topSelection.child_systems
        ? new Set(topSelection.child_systems.map((x) => x.structural_type))
        : new Set()
      const isMonomerGroup =
        isGroup && isEqual(child_types, new Set(['monomer']))

      // Determine the selection to center on.
      setSpecies(
        selected ? representationMap.current[selected]?.species : undefined,
      )
      const representation =
        representationMap.current[
          (independent ? selected : (topParent as string)) ?? ''
        ]
      if (representation) {
        representationRef.current = representation
        selectionRef.current = representation?.sele

        // Determine the selections to show opaque, i.e. as a solid color
        const opaque = new Set(selected ? [selected] : [])

        // Determine the selections to show transparent
        const transparent = new Set<string>(
          isGroup || structuralType === 'active orbitals'
            ? [topParent as string]
            : [],
        )

        // Determine whether to show cell
        const cellVisible = !(isMolecule || isMonomer || isMonomerGroup)
        if (cellVisible) {
          handleShowCell(showCell)
          handleShowLatticeConstants(showCell)
        } else {
          handleShowCell(false, false)
          handleShowLatticeConstants(false, false)
        }
        setDisableShowCell(!cellVisible)
        setDisableWrapMode(!independent)
        setWrapMode(representation.wrapMode)
        setDisableShowLatticeContants(!cellVisible)

        // Loop through representations and set the correct visualization
        for (const [key, value] of Object.entries(representationMap.current)) {
          const transparency = opaque.has(key)
            ? 1
            : transparent.has(key)
              ? 0.1
              : 0
          if (transparency) {
            value.atoms.setParameters({opacity: transparency})
            value.bonds.setParameters({opacity: transparency})
            value.atoms.setVisibility(true)
            value.bonds.setVisibility(showBonds)
          } else {
            value.atoms.setParameters({opacity: 0})
            value.atoms.setVisibility(false)
            value.bonds.setVisibility(false)
          }
        }
        if (componentRef.current) {
          wrapRepresentation(componentRef.current, representation)
        }

        // Configure and reset the view based on the basis vectors.
        const nBasis = 3
        if (nBasis === 3) {
          alignmentRef.current = [
            ['up', 'c'],
            ['right', 'a'],
          ]
          rotationsRef.current = [
            [0, 30, 0],
            [30, 0, 0],
          ]
        }
        handleReset()
      }
      setLoading(false)
      // We don't want this effect to react to 'showCell' or 'showBonds',
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      selected,
      system,
      ready,
      handleShowCell,
      handleShowLatticeConstants,
      handleReset,
    ])

    return (
      <StructureBase
        onTakeScreenshot={handleTakeScreenshot}
        onFullscreen={handleFullscreen}
        onReset={handleReset}
        wrapMode={wrapMode}
        onWrapModeChange={handleWrapModeChange}
        disableWrapMode={disableWrapMode}
        showLatticeConstants={showLatticeConstants}
        onShowLatticeConstants={handleShowLatticeConstants}
        disableShowLatticeConstants={disableShowLatticeConstants}
        accepted={accepted}
        onAccept={handleAccept}
        showBonds={showBonds}
        onShowBonds={handleShowBonds}
        disableShowBonds={disableShowBonds}
        showCell={showCell}
        onShowCell={handleShowCell}
        disableShowCell={disableShowCell}
        float={false}
        species={species}
        loading={loading}
        noData={noData}
        nAtoms={nAtoms}
        prompt={prompt}
        // File download is disabled for older archives where system has indices but
        // does not have atoms_ref filled.
        disableFileDownload={
          !isNil(system?.indices) && isNil(system?.atoms_ref)
        }
        sizeLimit={sizeLimit}
        entryId={entryId}
        path={selected}
        {...rest}
      >
        <div
          ref={canvasParentRef}
          style={{
            height: '100%',
            width: '100%',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          <div ref={canvasRef} style={{width: '100%', height: '100%'}} />
        </div>
      </StructureBase>
    )
  },
)

Structure.displayName = 'Structure'

const StructureWithErrorHandler = withErrorHandler('Could not load structure.')(
  Structure,
) as React.ComponentType<StructureProps>
StructureWithErrorHandler.displayName = 'Structure'
export default StructureWithErrorHandler

/**
 * Used to resolve which structure to load for the given selection.
 */
function getStructure(
  selected: string | undefined,
  entryId: string | undefined,
  topologyMap: TopologyMap | undefined,
): string | undefined {
  if (isNil(selected) || isNil(entryId) || isNil(topologyMap)) {
    return undefined
  }

  // Get path to the first system which stores a reference or actual data for
  // the structure and does not specify indices. This way the visualizer is a
  // bit more optimal compared to doing API calls for every subsystem.
  function getPath(top: TopologyNode | undefined): string | undefined {
    if (!top) return undefined
    let path: string | undefined
    if ((top.atoms_ref || top.atoms) && isNil(top.indices)) {
      path = top.system_id
    } else if (!isNil(top.indices)) {
      path = getPath(topologyMap![top.parent_system as string])
    }
    return path
  }
  return getPath(topologyMap[selected])
}

/**
 * Returns a quaternion that aligns the view according to the given input
 * options.
 */
function getAlignment(
  alignments: [string, string][] | undefined,
  directions: Record<string, THREE.Vector3>,
): THREE.Quaternion | undefined {
  // Check alignment validity
  if (alignments === undefined) return
  if (alignments.length > 2)
    throw Error('At most two alignments can be performed.')

  const finalQuaternion = new THREE.Quaternion()
  finalQuaternion.identity()
  const alignedDirections: string[] = []
  const rotate = (alignment: [string, string]) => {
    const direction = alignment[0]
    const target = alignment[1]
    const targetMap: Record<string, THREE.Vector3> = {
      up: new THREE.Vector3(0, 1, 0),
      down: new THREE.Vector3(0, -1, 0),
      right: new THREE.Vector3(-1, 0, 0),
      left: new THREE.Vector3(1, 0, 0),
      front: new THREE.Vector3(0, 0, -1),
      back: new THREE.Vector3(0, 0, 1),
    }
    const targetVector = targetMap[direction]

    // Determine the top direction
    const finalVector = directions[target]
    for (const alignedDirection of alignedDirections) {
      ;(finalVector as unknown as Record<string, number>)[alignedDirection] = 0
    }

    // Rotate the scene according to the selected top direction
    if (finalVector.length() > 1e-8) {
      const quaternion = new THREE.Quaternion().setFromUnitVectors(
        finalVector.clone().normalize(),
        targetVector.clone().normalize(),
      )
      finalQuaternion.premultiply(quaternion)

      // Rotate the given directions so that their direction will be correct
      // for the next aligment
      for (const dir in directions) {
        directions[dir].clone().applyQuaternion(quaternion)
      }

      if (direction === 'right' || direction === 'left') {
        alignedDirections.push('x')
      } else if (direction === 'up' || direction === 'down') {
        alignedDirections.push('y')
      } else if (direction === 'front' || direction === 'back') {
        alignedDirections.push('z')
      }
    }
  }

  // Apply the alignments
  for (const alignment of alignments) {
    rotate(alignment)
  }
  return finalQuaternion
}

/**
 * Used to set the lattice constant colors based on the theme.
 */
function setLatticeConstantsTheme(
  latticeConstants: THREE.Group | undefined,
  theme: Theme,
) {
  if (!latticeConstants) return
  const validNames = ['arc', 'arrowStem', 'arrowHead']
  latticeConstants.children.forEach((child: THREE.Object3D) => {
    const mesh = child as THREE.Mesh
    if (
      validNames.includes(child.name) &&
      (mesh.material as THREE.MeshBasicMaterial)?.color
    ) {
      ;(mesh.material as THREE.MeshBasicMaterial).color.set(
        theme.palette.text.primary,
      )
    }
  })
}

/**
 * Used to set the cell colors based on the theme.
 */
function setCellTheme(unitCell: THREE.Object3D | undefined, theme: Theme) {
  if (!unitCell) return
  const child = unitCell.children[0]
  if (
    child instanceof THREE.Line &&
    (child.material as THREE.LineBasicMaterial)
  ) {
    ;(child.material as THREE.LineBasicMaterial).color.set(
      theme.palette.text.primary,
    )
  }
}

/**
 * Used to set the stage colors based on the theme.
 */
function setStageTheme(stage: Stage | undefined, theme: Theme) {
  if (!stage) return
  stage.setParameters({backgroundColor: theme.palette.background.paper})
}

/**
 * Creates outlines for a cell specified by the given basis vectors.
 */
function createCell(
  origin: THREE.Vector3,
  basis: THREE.Vector3[],
  collapsed: boolean[],
  theme: Theme,
  linewidth: number,
  dashSize: number,
  gapSize: number,
): THREE.Object3D {
  const cell = new THREE.Object3D()
  let lineMaterial: THREE.LineBasicMaterial | THREE.LineDashedMaterial
  if (!(dashSize === 0 && gapSize === 0)) {
    lineMaterial = new THREE.LineDashedMaterial({
      linewidth: linewidth,
      dashSize: dashSize,
      gapSize: gapSize,
    })
  } else {
    lineMaterial = new THREE.LineBasicMaterial({
      linewidth: linewidth,
    })
  }

  function addEdge(points: THREE.Vector3[]) {
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points)
    const line = new THREE.Line(lineGeometry, lineMaterial)
    cell.add(line)
    line.computeLineDistances()
  }

  for (let len = basis.length, i = 0; i < len; ++i) {
    const isFirstCollapsed = collapsed[i]
    if (isFirstCollapsed) continue
    const basisVector = basis[i]

    // First edge
    const points1 = [origin, basisVector.clone().add(origin)]
    addEdge(points1)

    // Second edge
    const secondIndex = (i + 1) % len
    const isSecondCollapsed = collapsed[secondIndex]
    const secondAddition = basis[secondIndex].clone()
    if (!isSecondCollapsed) {
      const points2 = [
        secondAddition.clone().add(origin),
        basisVector.clone().add(secondAddition).add(origin),
      ]
      addEdge(points2)
    }

    // Third edge
    const thirdIndex = (i + 2) % len
    const isThirdCollapsed = collapsed[thirdIndex]
    const thirdAddition = basis[thirdIndex].clone()
    if (!isThirdCollapsed) {
      const points3 = [
        thirdAddition.clone().add(origin),
        basisVector.clone().add(thirdAddition).add(origin),
      ]
      addEdge(points3)
    }

    // Fourth edge
    if (!isSecondCollapsed && !isThirdCollapsed) {
      const points4 = [
        secondAddition.clone().add(thirdAddition).add(origin),
        basisVector.clone().add(secondAddition).add(thirdAddition).add(origin),
      ]
      addEdge(points4)
    }
  }

  setCellTheme(cell, theme)
  return cell
}

/**
 * Visualizes the lattice constants using the given visualization options.
 */
function createLatticeConstants(
  basis: THREE.Vector3[],
  periodicity: boolean[],
  collapsed: boolean[],
  valid: boolean[],
  options: LatticeConstantOptions,
  theme: Theme,
): THREE.Group {
  // Delete old instance
  const latticeConstants = new THREE.Group()
  const opt = options

  // Determine the periodicity and setup the visualization accordingly
  const periodicIndices: number[] = []
  for (let dim = 0; dim < 3; ++dim) {
    const p1 = periodicity[dim]
    const p2 = periodicity[(dim + 1) % 3]
    const p3 = periodicity[(dim + 2) % 3]
    if (p1 && !p2 && !p3) {
      periodicIndices.push(dim)
      break
    } else if (p1 && p2 && !p3) {
      periodicIndices.push(dim)
      periodicIndices.push((dim + 1) % 3)
      break
    }
  }

  // Create new instances
  const axisOffset = 1.3

  let iBasis = -1
  const cellBasisColors: string[] = []
  cellBasisColors.push(opt.a.color)
  cellBasisColors.push(opt.b.color)
  cellBasisColors.push(opt.c.color)
  const angleColors: string[] = []
  angleColors.push(opt.alpha.color)
  angleColors.push(opt.beta.color)
  angleColors.push(opt.gamma.color)
  const angleStrokeColors: string[] = []
  angleStrokeColors.push(
    opt.alpha?.stroke?.color === undefined
      ? opt.stroke.color
      : opt.alpha.stroke.color,
  )
  angleStrokeColors.push(
    opt.beta?.stroke?.color === undefined
      ? opt.stroke.color
      : opt.beta.stroke.color,
  )
  angleStrokeColors.push(
    opt.gamma?.stroke?.color === undefined
      ? opt.stroke.color
      : opt.gamma.stroke.color,
  )
  const angleStrokeWidths: number[] = []
  angleStrokeWidths.push(
    opt.alpha?.stroke?.width === undefined
      ? opt.stroke.width
      : opt.alpha.stroke.width,
  )
  angleStrokeWidths.push(
    opt.beta?.stroke?.width === undefined
      ? opt.stroke.width
      : opt.beta.stroke.width,
  )
  angleStrokeWidths.push(
    opt.gamma?.stroke?.width === undefined
      ? opt.stroke.width
      : opt.gamma.stroke.width,
  )
  const angleLabels: string[] = [
    opt.gamma.label,
    opt.alpha.label,
    opt.beta.label,
  ]
  const axisLabels: (string | THREE.Object3D)[] = [
    opt.a.label,
    opt.b.label,
    opt.c.label,
  ]
  const angleEnableds: (boolean | undefined)[] = [
    opt.gamma.enabled,
    opt.alpha.enabled,
    opt.beta.enabled,
  ]
  const axisEnableds: (boolean | undefined)[] = [
    opt.a.enabled,
    opt.b.enabled,
    opt.c.enabled,
  ]
  const axisFonts: string[] = []
  axisFonts.push(opt.a.font === undefined ? opt.font : opt.a.font)
  axisFonts.push(opt.b.font === undefined ? opt.font : opt.b.font)
  axisFonts.push(opt.c.font === undefined ? opt.font : opt.c.font)
  const axisFontSizes: number[] = []
  axisFontSizes.push(opt.a.size === undefined ? opt.size : opt.a.size)
  axisFontSizes.push(opt.b.size === undefined ? opt.size : opt.b.size)
  axisFontSizes.push(opt.c.size === undefined ? opt.size : opt.c.size)
  const strokeColors: string[] = []
  strokeColors.push(
    opt.a?.stroke?.color === undefined ? opt.stroke.color : opt.a.stroke.color,
  )
  strokeColors.push(
    opt.b?.stroke?.color === undefined ? opt.stroke.color : opt.b.stroke.color,
  )
  strokeColors.push(
    opt.c?.stroke?.color === undefined ? opt.stroke.color : opt.c.stroke.color,
  )
  const strokeWidths: number[] = []
  strokeWidths.push(
    opt.a?.stroke?.width === undefined ? opt.stroke.width : opt.a.stroke.width,
  )
  strokeWidths.push(
    opt.b?.stroke?.width === undefined ? opt.stroke.width : opt.b.stroke.width,
  )
  strokeWidths.push(
    opt.c?.stroke?.width === undefined ? opt.stroke.width : opt.c.stroke.width,
  )
  const angleFonts: string[] = []
  angleFonts.push(opt.alpha.font === undefined ? opt.font : opt.alpha.font)
  angleFonts.push(opt.beta.font === undefined ? opt.font : opt.beta.font)
  angleFonts.push(opt.gamma.font === undefined ? opt.font : opt.gamma.font)
  const angleFontSizes: number[] = []
  angleFontSizes.push(opt.alpha.size === undefined ? opt.size : opt.alpha.size)
  angleFontSizes.push(opt.beta.size === undefined ? opt.size : opt.beta.size)
  angleFontSizes.push(opt.gamma.size === undefined ? opt.size : opt.gamma.size)

  // If 2D periodic, we save the periodic indices, and ensure a right
  // handed coordinate system.
  for (let iTrueBasis = 0; iTrueBasis < 3; ++iTrueBasis) {
    iBasis += 1
    const axisLabel = axisLabels[iBasis] as string
    const axisColor = cellBasisColors[iBasis]
    const axisFont = axisFonts[iBasis]
    const axisFontSize = axisFontSizes[iBasis]
    const angleFontSize = angleFontSizes[iBasis]
    const strokeWidth = strokeWidths[iBasis]
    const strokeColor = strokeColors[iBasis]
    const angleFont = angleFonts[iBasis]
    const angleColor = angleColors[iBasis]
    const angleLabel = angleLabels[iBasis]
    const angleStrokeColor = angleStrokeColors[iBasis]
    const angleStrokeWidth = angleStrokeWidths[iBasis]
    const axisEnabled = axisEnableds[iBasis]
    const angleEnabled = angleEnableds[iBasis]

    const collapsed1 = collapsed[iTrueBasis]
    const collapsed2 = collapsed[(iTrueBasis + 1) % 3]
    const collapsed3 = collapsed[(iTrueBasis + 2) % 3]
    const valid1 = valid[iTrueBasis]
    const valid2 = valid[(iTrueBasis + 1) % 3]
    const basisVec1 = basis[iTrueBasis]
    const basisVec2 = basis[(iTrueBasis + 1) % 3].clone()
    const basisVec3 = basis[(iTrueBasis + 2) % 3].clone()

    // Basis and angle label selection, same for all systems
    if (axisEnabled && !collapsed1 && valid1) {
      const origin = new THREE.Vector3(0, 0, 0)
      const dir = basisVec1.clone()

      // Add an axis label
      const textPos = dir.clone().multiplyScalar(0.5)
      let labelOffset: THREE.Vector3
      let newBasis: THREE.Vector3
      if (collapsed2 && collapsed3) {
        newBasis = new THREE.Vector3(0, 0, 1)
        labelOffset = new THREE.Vector3().crossVectors(basisVec1, newBasis)
      } else if (collapsed2) {
        newBasis = new THREE.Vector3().crossVectors(basisVec1, basisVec3)
        labelOffset = new THREE.Vector3().crossVectors(basisVec1, newBasis)
      } else if (collapsed3) {
        newBasis = new THREE.Vector3().crossVectors(basisVec1, basisVec2)
        labelOffset = new THREE.Vector3().crossVectors(basisVec1, newBasis)
      } else {
        const labelOffset1 = new THREE.Vector3().crossVectors(
          basisVec1,
          basisVec2,
        )
        const labelOffset2 = new THREE.Vector3().crossVectors(
          basisVec1,
          basisVec3,
        )
        labelOffset = new THREE.Vector3().sub(labelOffset1).add(labelOffset2)
      }
      labelOffset.normalize()
      labelOffset.multiplyScalar(0.8)
      textPos.add(labelOffset)

      const axisLabelSprite = createLabel(
        textPos,
        axisLabel,
        axisColor,
        axisFont,
        axisFontSize,
        new THREE.Vector2(0.0, 0.0),
        strokeWidth,
        strokeColor,
      )
      latticeConstants.add(axisLabelSprite)
      axisLabels.push(axisLabelSprite)

      // Add basis vector colored line
      const cellVectorMaterial = new THREE.MeshBasicMaterial({
        color: axisColor,
        transparent: true,
        opacity: 0.75,
      })
      const cellVector = basisVec1.clone()
      const cellVectorLine = createCylinder(
        origin.clone(),
        cellVector.clone().add(origin),
        0.09,
        10,
        cellVectorMaterial,
      )
      latticeConstants.add(cellVectorLine)

      // Add basis vector axis line
      const cellAxisMaterial = new THREE.MeshBasicMaterial({
        color: '#000000',
      })
      const axisStart = basis[iTrueBasis].clone()
      const axisEnd = axisStart
        .clone()
        .multiplyScalar(1 + axisOffset / axisStart.length())
      const cellAxisVectorLine = createCylinder(
        origin.clone(),
        axisEnd,
        0.02,
        10,
        cellAxisMaterial,
      )
      cellAxisVectorLine.name = 'arrowStem'
      latticeConstants.add(cellAxisVectorLine)

      // Add axis arrow
      const arrowGeometry = new THREE.CylinderGeometry(0, 0.1, 0.5, 12)
      const arrowMaterial = new THREE.MeshBasicMaterial({
        color: 0x000000,
      })
      const arrow = new THREE.Mesh(arrowGeometry, arrowMaterial)
      arrow.name = 'arrowHead'
      arrow.position.copy(dir).multiplyScalar(1 + axisOffset / dir.length())
      arrow.lookAt(new THREE.Vector3())
      arrow.rotateX(-Math.PI / 2)
      latticeConstants.add(arrow)
    }

    // Add angle label and curve
    if (angleEnabled && !collapsed1 && !collapsed2 && valid1 && valid2) {
      const arcMaterial = new THREE.LineDashedMaterial({
        color: 0x000000,
        linewidth: 2,
        dashSize: 0.2,
        gapSize: 0.1,
      })

      const normal = new THREE.Vector3().crossVectors(basisVec1, basisVec2)
      const angle = basisVec1.angleTo(basisVec2)
      const maxRadius = 5
      const minRadius = 1
      const radius = Math.max(
        Math.min(
          (1 / 6) * basisVec1.length(),
          (1 / 6) * basisVec2.length(),
          maxRadius,
        ),
        minRadius,
      )
      const curve = new THREE.EllipseCurve(
        0,
        0, // ax, aY
        radius,
        radius, // xRadius, yRadius
        0,
        angle, // aStartAngle, aEndAngle
        false, // aClockwise
        0, // aRotation
      )
      const nArcPoints = 20
      const points = curve.getSpacedPoints(nArcPoints)
      const arcGeometry = new THREE.BufferGeometry().setFromPoints(points)
      const arc = new THREE.Line(arcGeometry, arcMaterial)
      arc.name = 'arc'
      arc.computeLineDistances()

      // First rotate the arc so that it's x-axis points towards the
      // first basis vector that defines the arc
      const xAxis = new THREE.Vector3(1, 0, 0)
      const quaternion = new THREE.Quaternion().setFromUnitVectors(
        xAxis,
        basisVec1.clone().normalize(),
      )
      arc.quaternion.copy(quaternion)

      // Then rotate the arc along it's x axis so that the xy-plane
      // coincides with the plane defined by the the two basis vectors
      // that define the plane.
      const verticesArray = (
        arcGeometry.attributes.position as THREE.BufferAttribute
      ).array as Float32Array
      const nVertices = verticesArray.length / 3
      const lastArcPointLocal = new THREE.Vector3().fromArray(
        verticesArray as unknown as number[],
        (nVertices - 1) * 3,
      )
      arc.updateMatrixWorld() // The positions are not otherwise updated properly
      const lastArcPointWorld = arc.localToWorld(lastArcPointLocal.clone())

      // The angle direction is defined by the first basis vector
      const axis = basisVec1
      const arcNormal = new THREE.Vector3().crossVectors(
        axis,
        lastArcPointWorld,
      )
      let planeAngle = normal.angleTo(arcNormal)
      const planeCross = new THREE.Vector3().crossVectors(
        basisVec2,
        lastArcPointWorld,
      )
      const directionValue = planeCross.dot(axis)
      if (directionValue > 0) {
        planeAngle = -planeAngle
      }
      arc.rotateX(planeAngle)

      // Add label for the angle
      arc.updateMatrixWorld() // The positions are not otherwise updated properly
      arc.updateMatrix() // The positions are not otherwise updated properly
      const angleLabelPos = arc.localToWorld(
        new THREE.Vector3().fromArray(
          verticesArray as unknown as number[],
          (nArcPoints / 2 - 1) * 3,
        ),
      )
      const angleLabelLen = angleLabelPos.length()
      angleLabelPos.multiplyScalar(1 + 0.3 / angleLabelLen)
      const angleLabelObj = createLabel(
        angleLabelPos,
        angleLabel.toString(),
        angleColor,
        angleFont,
        angleFontSize,
        new THREE.Vector2(0.0, 0.0),
        angleStrokeWidth,
        angleStrokeColor,
      )
      latticeConstants.add(angleLabelObj)
      latticeConstants.add(arc)
    }
  }

  setLatticeConstantsTheme(latticeConstants, theme)
  return latticeConstants
}

/**
 * Helper function for creating a text sprite that lives in 3D space.
 */
function createLabel(
  position: THREE.Vector3,
  label: string,
  color: string,
  fontFamily: string,
  fontSize: number,
  offset: THREE.Vector2 | undefined = undefined,
  strokeWidth: number = 0,
  strokeColor: string = '#000',
): THREE.Object3D {
  const canvas = document.createElement('canvas')
  const size = 256
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  // Draw label
  const fontFactor = 0.9
  ctx.fillStyle = color
  ctx.font = `${fontFactor * size}px ${fontFamily}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (strokeWidth > 0) {
    ctx.lineWidth = strokeWidth * size
    ctx.strokeStyle = strokeColor
    ctx.strokeText(label, size / 2, size / 2)
  }
  ctx.fillText(label, size / 2, size / 2)

  const texture = new THREE.Texture(canvas)
  texture.needsUpdate = true
  const material = new THREE.SpriteMaterial({map: texture})
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(fontSize, fontSize, 1)

  // Apply offset
  if (offset === undefined) {
    offset = new THREE.Vector2(0, 0)
  }
  const trueOffset = new THREE.Vector2()
  trueOffset.addVectors(offset, new THREE.Vector2(0.5, 0.5))
  sprite.center.copy(trueOffset)

  const labelRoot = new THREE.Object3D()
  labelRoot.position.copy(position)
  labelRoot.add(sprite)

  return labelRoot
}

/**
 * Helper function for creating a cylinder mesh.
 */
function createCylinder(
  pos1: THREE.Vector3,
  pos2: THREE.Vector3,
  radius: number,
  nSegments: number,
  material: THREE.Material,
): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(pos2, pos1)
  const dirLen = direction.length()
  const dirNorm = direction.clone().divideScalar(dirLen)
  const arrow = new THREE.ArrowHelper(dirNorm, pos1)
  const edgeGeometry = new THREE.CylinderGeometry(
    radius,
    radius,
    dirLen,
    nSegments,
  )
  const edge = new THREE.Mesh(edgeGeometry, material)
  edge.rotation.copy(arrow.rotation.clone())
  edge.position.copy(
    new THREE.Vector3().addVectors(pos1, direction.multiplyScalar(0.5)),
  )

  return edge
}

/**
 * Used to add custom three.js objects to an NGL stage. Note that this adds the
 * object to an item inside 'modelGroup'. This is the easiest way to attach the
 * objects to a group with the correct translations and rotations, but may break
 * if the first item is not a group.
 */
function addObject3DToStage(object: THREE.Object3D, stage: Stage): void {
  const scene = stage.viewer.scene
  const rotationGroup = scene.getObjectByName('rotationGroup')!
  const translationGroup = rotationGroup.getObjectByName('translationGroup')!
  const modelGroup = translationGroup.getObjectByName('modelGroup')!
  // The object is added to the second last group, which is that corresponds to
  // the unit cell representation.
  const group = modelGroup.children[modelGroup.children.length - 2]
  group.add(object)
}

/**
 * For setting the positions according to the currently set wrapmode.
 */
function wrapRepresentation(
  component: StructureComponent,
  representation: Representation,
): void {
  let posNew: THREE.Vector3[] | undefined
  const indices = representation.indices
  const wrapMode = representation.wrapMode
  const basis = component.basis
  const cartToFrac = component.cartToFrac
  const fracToCart = component.fracToCart
  const pbc = component.pbc
  const structure = component.structure

  if (!basis) return
  if (!pbc || !pbc.some((a) => a)) return
  if (!cartToFrac || !fracToCart) return

  // Gather and store the original cartesian positions if they are not already
  // resolved.
  if (isNil(representation.posCart)) {
    representation.posCart = []
    for (const index of indices) {
      const ap = structure.getAtomProxy(index)
      representation.posCart.push(ap.positionToVector3(new THREE.Vector3()))
    }
  }

  // Use wrapped positions
  if (wrapMode === wrapModes.wrap.key) {
    if (!isNil(representation.posWrap)) {
      posNew = representation.posWrap
    } else {
      posNew = representation.posCart!.map((pos) => {
        return pos.clone().applyMatrix4(cartToFrac)
      })
      wrapPositions(posNew, cartToFrac, pbc)
      posNew = posNew.map((pos) => pos.applyMatrix4(fracToCart))
      representation.posWrap = posNew
    }
    // Use unwrapped positions
  } else if (wrapMode === wrapModes.unwrap.key) {
    if (!isNil(representation.posUnwrap)) {
      posNew = representation.posUnwrap
    } else {
      const posFrac = representation.posCart!.map((pos) => {
        return pos.clone().applyMatrix4(cartToFrac)
      })
      const centerOfPos = getCenterOfPositions(posFrac, pbc)
      posNew = posFrac.map((pos) =>
        pos.add(new Vector3(0.5, 0.5, 0.5).sub(centerOfPos)),
      )
      wrapPositions(posNew, cartToFrac, pbc)
      posNew = posNew.map((pos) => pos.applyMatrix4(fracToCart))
      representation.posUnwrap = posNew
    }
    // Use original positions
  } else if (wrapMode === wrapModes.original.key) {
    posNew = representation.posCart
  } else {
    throw Error('Invalid wrapmode provided.')
  }

  // Set new positions within the structure data. This follows roughly the
  // Structure.updatePosition()-function in NGL.
  let i = 0
  for (const index of indices) {
    const ap = structure.getAtomProxy(index)
    ap.positionFromVector3(posNew![i])
    ++i
  }

  // This updates the actual visuals. TODO: not sure why this is producing an
  // exception, ignored for now.
  ;(component.structure as unknown as {_hasCoords: unknown})._hasCoords =
    undefined
  component.structure.refreshPosition()
  try {
    component.updateRepresentations({position: true})
  } catch {
    // ignore
  }
}

/**
 * Wraps fractional positions within a cell respecting periodic boundary
 * conditions. Wrapping is done in place.
 */
function wrapPositions(
  posFrac: THREE.Vector3[],
  cartToFrac: THREE.Matrix4,
  pbc: boolean[],
): void {
  const eps = 1e-2
  const epsArray = new THREE.Vector3(eps, eps, eps)
    .applyMatrix4(cartToFrac)
    .toArray()
  const center = [0.5, 0.5, 0.5] // Positions will be nearest to this location
  const shift = center.map((center, i) =>
    pbc[i] ? center - 0.5 - epsArray[i] : 0,
  )
  for (let len = posFrac.length, i = 0; i < len; ++i) {
    const iFracPos = posFrac[i]
    for (let i = 0; i < 3; ++i) {
      if (!pbc[i]) continue
      const comp = iFracPos.getComponent(i)
      let remainder = ((comp - shift[i]) % 1) + shift[i]
      // Unlike in python, remainder in javascript can be negative
      if (remainder < -epsArray[i]) remainder += 1
      iFracPos.setComponent(i, remainder)
    }
  }
}

/**
 * Calculates the center of positions and also takes the periodicity of the
 * system into account.
 *
 * The algorithm is replicated from:
 * https://en.wikipedia.org/wiki/Center_of_mass#Systems_with_periodic_boundary_conditions
 */
function getCenterOfPositions(
  posFrac: THREE.Vector3[],
  pbc: boolean[],
): THREE.Vector3 {
  const center = new Vector3()
  const total = posFrac.length
  for (const iComp of [0, 1, 2]) {
    const iPbc = pbc[iComp]
    let centerComp: number
    if (iPbc) {
      let xiSum = 0
      let zetaSum = 0
      for (const pos of posFrac) {
        const component = pos.getComponent(iComp)
        const theta = component * 2 * Math.PI
        xiSum += Math.cos(theta)
        zetaSum += Math.sin(theta)
      }
      const xiMean = xiSum / total
      const zetaMean = zetaSum / total
      const thetaMean = Math.atan2(-zetaMean, -xiMean) + Math.PI
      centerComp = thetaMean / (2 * Math.PI)
    } else {
      let sum = 0
      for (const pos of posFrac) {
        sum += pos.getComponent(iComp)
      }
      centerComp = sum / posFrac.length
    }
    center.setComponent(iComp, centerComp)
  }
  return center
}

const schemeId = ColormakerRegistry.addScheme(function (this: {
  atomColor?: (atom: unknown) => number
}) {
  this.atomColor = function (atom) {
    const a = atom as {atomMap: {species: SpeciesMap}; element: string}
    return a.atomMap.species[a.element].color
  }
} as unknown as Parameters<typeof ColormakerRegistry.addScheme>[0])

/**
 * Creates a palette of distinct colors.
 */
function palette(count: number): string[] {
  const goldenAngle = 137.508
  function selectColor(i: number) {
    const hue = (i * goldenAngle) % 360
    return hsl(hue, 0.8, 0.5).hex()
  }
  const values: string[] = []
  for (let i = 3; i < count + 3; ++i) {
    values.push(selectColor(i))
  }
  return values
}

const ELEMENT_COLORS: Record<string, number> = {
  H: 0xffffff,
  HE: 0xd9ffff,
  LI: 0xcc80ff,
  BE: 0xc2ff00,
  B: 0xffb5b5,
  C: 0x909090,
  N: 0x3050f8,
  O: 0xff0d0d,
  F: 0x90e050,
  NE: 0xb3e3f5,
  NA: 0xab5cf2,
  MG: 0x8aff00,
  AL: 0xbfa6a6,
  SI: 0xf0c8a0,
  P: 0xff8000,
  S: 0xffff30,
  CL: 0x1ff01f,
  AR: 0x80d1e3,
  K: 0x8f40d4,
  CA: 0x3dff00,
  SC: 0xe6e6e6,
  TI: 0xbfc2c7,
  V: 0xa6a6ab,
  CR: 0x8a99c7,
  MN: 0x9c7ac7,
  FE: 0xe06633,
  CO: 0xf090a0,
  NI: 0x50d050,
  CU: 0xc88033,
  ZN: 0x7d80b0,
  GA: 0xc28f8f,
  GE: 0x668f8f,
  AS: 0xbd80e3,
  SE: 0xffa100,
  BR: 0xa62929,
  KR: 0x5cb8d1,
  RB: 0x702eb0,
  SR: 0x00ff00,
  Y: 0x94ffff,
  ZR: 0x94e0e0,
  NB: 0x73c2c9,
  MO: 0x54b5b5,
  TC: 0x3b9e9e,
  RU: 0x248f8f,
  RH: 0x0a7d8c,
  PD: 0x006985,
  AG: 0xc0c0c0,
  CD: 0xffd98f,
  IN: 0xa67573,
  SN: 0x668080,
  SB: 0x9e63b5,
  TE: 0xd47a00,
  I: 0x940094,
  XE: 0x940094,
  CS: 0x57178f,
  BA: 0x00c900,
  LA: 0x70d4ff,
  CE: 0xffffc7,
  PR: 0xd9ffc7,
  ND: 0xc7ffc7,
  PM: 0xa3ffc7,
  SM: 0x8fffc7,
  EU: 0x61ffc7,
  GD: 0x45ffc7,
  TB: 0x30ffc7,
  DY: 0x1fffc7,
  HO: 0x00ff9c,
  ER: 0x00e675,
  TM: 0x00d452,
  YB: 0x00bf38,
  LU: 0x00ab24,
  HF: 0x4dc2ff,
  TA: 0x4da6ff,
  W: 0x2194d6,
  RE: 0x267dab,
  OS: 0x266696,
  IR: 0x175487,
  PT: 0xd0d0e0,
  AU: 0xffd123,
  HG: 0xb8b8d0,
  TL: 0xa6544d,
  PB: 0x575961,
  BI: 0x9e4fb5,
  PO: 0xab5c00,
  AT: 0x754f45,
  RN: 0x428296,
  FR: 0x420066,
  RA: 0x007d00,
  AC: 0x70abfa,
  TH: 0x00baff,
  PA: 0x00a1ff,
  U: 0x008fff,
  NP: 0x0080ff,
  PU: 0x006bff,
  AM: 0x545cf2,
  CM: 0x785ce3,
  BK: 0x8a4fe3,
  CF: 0xa136d4,
  ES: 0xb31fd4,
  FM: 0xb31fba,
  MD: 0xb30da6,
  NO: 0xbd0d87,
  LR: 0xc70066,
  RF: 0xcc0059,
  DB: 0xd1004f,
  SG: 0xd90045,
  BH: 0xe00038,
  HS: 0xe6002e,
  MT: 0xeb0026,
  DS: 0xffffff,
  RG: 0xffffff,
  CN: 0xffffff,
  UUT: 0xffffff,
  FL: 0xffffff,
  UUP: 0xffffff,
  LV: 0xffffff,
  UUH: 0xffffff,
  D: 0xffffc0,
  T: 0xffffa0,
}

const VDW_RADII: Record<number, number> = {
  1: 1.1,
  2: 1.4,
  3: 1.81,
  4: 1.53,
  5: 1.92,
  6: 1.7,
  7: 1.55,
  8: 1.52,
  9: 1.47,
  10: 1.54,
  11: 2.27,
  12: 1.73,
  13: 1.84,
  14: 2.1,
  15: 1.8,
  16: 1.8,
  17: 1.75,
  18: 1.88,
  19: 2.75,
  20: 2.31,
  21: 2.3,
  22: 2.15,
  23: 2.05,
  24: 2.05,
  25: 2.05,
  26: 2.05,
  27: 2.0,
  28: 2.0,
  29: 2.0,
  30: 2.1,
  31: 1.87,
  32: 2.11,
  33: 1.85,
  34: 1.9,
  35: 1.83,
  36: 2.02,
  37: 3.03,
  38: 2.49,
  39: 2.4,
  40: 2.3,
  41: 2.15,
  42: 2.1,
  43: 2.05,
  44: 2.05,
  45: 2.0,
  46: 2.05,
  47: 2.1,
  48: 2.2,
  49: 2.2,
  50: 1.93,
  51: 2.17,
  52: 2.06,
  53: 1.98,
  54: 2.16,
  55: 3.43,
  56: 2.68,
  57: 2.5,
  58: 2.48,
  59: 2.47,
  60: 2.45,
  61: 2.43,
  62: 2.42,
  63: 2.4,
  64: 2.38,
  65: 2.37,
  66: 2.35,
  67: 2.33,
  68: 2.32,
  69: 2.3,
  70: 2.28,
  71: 2.27,
  72: 2.25,
  73: 2.2,
  74: 2.1,
  75: 2.05,
  76: 2.0,
  77: 2.0,
  78: 2.05,
  79: 2.1,
  80: 2.05,
  81: 1.96,
  82: 2.02,
  83: 2.07,
  84: 1.97,
  85: 2.02,
  86: 2.2,
  87: 3.48,
  88: 2.83,
  89: 2.0,
  90: 2.4,
  91: 2.0,
  92: 2.3,
  93: 2.0,
  94: 2.0,
  95: 2.0,
  96: 2.0,
  97: 2.0,
  98: 2.0,
  99: 2.0,
  100: 2.0,
  101: 2.0,
  102: 2.0,
  103: 2.0,
  104: 2.0,
  105: 2.0,
  106: 2.0,
  107: 2.0,
  108: 2.0,
  109: 2.0,
  110: 2.0,
  111: 2.0,
  112: 2.0,
  113: 2.0,
  114: 2.0,
  115: 2.0,
  116: 2.0,
  117: 2.0,
  118: 2.0,
}

/**
 * Given an atomic number, return a tuple:
 *   [ speciesId, { label, radius, color } ]
 */
function fromAtomicNumber(atomicNumber: number): [string, Species] {
  // For example, if you have an external `elementData` array with each element's symbol:
  const speciesLabel: string =
    (elementData as unknown as {symbol: string}[])?.[atomicNumber - 1]
      ?.symbol ?? '??'
  const speciesId = speciesLabel.toUpperCase()
  const colorHex = ELEMENT_COLORS[speciesId] || 0xff1493 // fallback color (DeepPink)

  return [
    speciesId,
    {
      label: speciesLabel,
      radius: VDW_RADII[atomicNumber],
      color: colorHex,
    },
  ]
}

/**
 * Given atom parameters-section and an atoms-section, return a map of species
 * ids and the corresponding species config and a list of species IDs for each
 * atom.
 */
function getSpeciesMap(
  atomParameters: AtomParameter[] | undefined,
  atoms: Atoms,
): [SpeciesMap, string[]] {
  const speciesMap: SpeciesMap = {}
  const speciesIds: string[] = []
  const customSpeciesList: string[] = []

  // We assume `atoms.positions.length` and `atoms.species` are valid.
  atoms.positions.forEach((_, i) => {
    // Attempt to get atomicNumber first from `atoms.species`,
    // then fall back to `atomParameters[i].atom_number`.
    const atomicNumber = atoms.species?.[i] || atomParameters?.[i]?.atom_number

    let speciesId: string
    if (atomicNumber) {
      // Use the standard table-based logic.
      const [id, speciesObj] = fromAtomicNumber(atomicNumber)
      speciesId = id
      // Only set once if it's not in the map.
      if (!(speciesId in speciesMap)) {
        speciesMap[speciesId] = speciesObj
      }
    } else {
      // We have a custom species with no official atomic number.
      const {label, mass} = atomParameters![i]
      speciesId = label!.toUpperCase()
      speciesMap[speciesId] = {
        label: label!,
        // Radius is set so that the hydrogen "density" (using vdW radiii,
        // assuming spherical shape) is achieved with the given mass. If no mass
        // is specified, the hydrogen radius is used as a default.
        radius: mass
          ? Math.pow(mass / 1.6735575e-27, 1.0 / 3.0) * VDW_RADII[1]
          : VDW_RADII[1],
        color: 0,
      }
      customSpeciesList.push(speciesId)
    }

    speciesIds.push(speciesId)
  })

  // Assign distinct palette colors to custom species only.
  if (customSpeciesList.length > 0) {
    const colors = palette(customSpeciesList.length)
    customSpeciesList.forEach((speciesId, i) => {
      const colorHex = parseInt(colors[i].replace('#', '0x'))
      speciesMap[speciesId].color = colorHex
    })
  }

  return [speciesMap, speciesIds]
}
