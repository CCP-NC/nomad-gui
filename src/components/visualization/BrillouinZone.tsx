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

/* eslint-disable @typescript-eslint/no-explicit-any */
import {Box, Typography} from '@mui/material'
import {useTheme} from '@mui/material/styles'
import {cloneDeep, isNil, merge} from 'lodash'
import React, {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {useResizeDetector} from 'react-resize-detector'
import * as THREE from 'three'
import {MeshLine, MeshLineMaterial} from 'three.meshline'
import voronoi from 'voronoi-diagram'

import {
  Action as LegacyAction,
  Actions as LegacyActions,
} from '../../legacy/components/Actions'
import Floatable from '../../legacy/components/visualization/Floatable'
import Placeholder from '../../legacy/components/visualization/Placeholder'
import {distance, scale} from '../../legacy/utils'
import NoData from '../editor/NoData'
import {
  CameraAltIcon,
  FullscreenExitIcon,
  FullscreenIcon,
  ReplayIcon,
} from '../misc/icons'
import {Viewer} from '../viewer3d/viewer'
import {getConvexGeometry} from './convexgeometry'

type BrillouinZoneSegment = {
  endpoints_labels?: [string, string]
  kpoints: number[][]
}

export type BrillouinZoneData = {
  reciprocal_cell: number[][]
  segment: BrillouinZoneSegment[]
}

type BrillouinZoneProps = {
  data?: BrillouinZoneData | false
  captureName?: string
  'data-testid'?: string
}

/**
 * Interactive 3D Brillouin zone viewer.
 */
const BrillouinZone = React.memo<BrillouinZoneProps>(
  ({data, captureName = 'brillouin_zone', 'data-testid': testID}) => {
    const [fullscreen, setFullscreen] = useState(false)
    const [loading, setLoading] = useState(true)
    const {width, height, ref} = useResizeDetector<HTMLDivElement>()
    const refViewer = useRef<BrillouinZoneViewer | null>(null)
    const theme = useTheme()

    const {lightOptions, darkOptions} = useMemo(() => {
      return {
        lightOptions: {
          segments: {color: theme.palette.primary.main},
          kpoints: {
            label: {
              color: theme.palette.primary.main,
              stroke: {color: '#000000'},
            },
            point: {color: theme.palette.primary.main},
          },
        },
        darkOptions: {
          basis: {
            axis: {color: '#ffffff'},
          },
          segments: {color: theme.palette.primary.main},
          faces: {
            color: '#2A2D34',
            outline: {color: '#777777'},
          },
          kpoints: {
            label: {
              color: theme.palette.primary.main,
              stroke: {color: '#000000'},
            },
            point: {color: theme.palette.primary.main},
          },
        },
      }
    }, [theme.palette])

    // Load the data into the viewer
    useEffect(() => {
      if (!data || !ref.current) {
        setLoading(false)
        return
      }
      const isFirstLoad = !refViewer.current
      if (!refViewer.current) {
        refViewer.current = new BrillouinZoneViewer(undefined)
        refViewer.current.changeHostElement(ref.current)
        refViewer.current.fitCanvas()
      }
      const viewer = refViewer.current

      // Format data from section_k_band into the form used by the viewer
      const basis = scale(data.reciprocal_cell, 1e-10)
      const kpoints: Array<[string, number[]]> = []
      const segments: number[][][] = []
      const finalData = {basis, kpoints, segments}
      let previousPoint: number[] | undefined
      let segment: number[][] = []
      for (const seg of data.segment) {
        const labels = seg.endpoints_labels
        const start = seg.kpoints[0]
        const end = seg.kpoints.slice(-1)[0]
        if (
          !previousPoint ||
          (previousPoint && distance(start, previousPoint) >= 1e-8)
        ) {
          // Push old segment
          if (segment.length > 0) {
            segments.push(segment)
          }
          // Start new segment
          segment = []
          segment.push(start)
          if (labels !== undefined) {
            kpoints.push([labels[0], start])
          }
        }
        segment.push(end)
        if (labels !== undefined) {
          kpoints.push([labels[1], end])
        }
        previousPoint = end
      }
      // Push last segment
      segments.push(segment)

      const options = theme.palette.mode === 'dark' ? darkOptions : lightOptions

      // Load data into viewer (rebuilds geometry with current colors)
      viewer.load(finalData, options)

      if (isFirstLoad) {
        viewer.setRotation([1, 0, 0, 0])
        viewer.align([
          ['up', 'a'],
          ['front', 'segments'],
        ])
        viewer.rotate([
          [0, 1, 0, 45],
          [1, 0, 0, 25],
        ])
        viewer.controls({
          resetOnDoubleClick: false,
          pan: {enabled: false},
        })
        viewer.fit(fitMargin)
        viewer.saveCameraReset()
      }
      viewer.render()
      setLoading(false)
      // Theme colors are applied here for the initial load; subsequent theme
      // changes are handled by the dedicated theme useEffect below.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, ref])

    // Handle theme changes in the visualization
    useEffect(() => {
      const viewer = refViewer.current
      if (!viewer) return
      const options = theme.palette.mode === 'dark' ? darkOptions : lightOptions
      viewer.setOptions(options)
      viewer.render()
    }, [theme.palette.mode, darkOptions, lightOptions])

    useEffect(() => {
      if (refViewer.current && width && height) {
        refViewer.current.fitCanvas()
        refViewer.current.fit(fitMargin)
        refViewer.current.render()
      }
    }, [width, height])

    const toggleFullscreen = useCallback(() => {
      setFullscreen((prev) => !prev)
    }, [])

    const takeScreencapture = useCallback(() => {
      refViewer.current?.takeScreenShot(captureName)
    }, [captureName])

    const handleReset = useCallback(() => {
      refViewer.current?.resetCamera()
      refViewer.current?.fit(fitMargin)
      refViewer.current?.render()
    }, [])

    // If data is set explicitly to false, we show the NoData component.
    if (data === false) {
      return <NoData />
    }
    if (loading) {
      return <Placeholder data-testid={testID && `${testID}-placeholder`} />
    }
    return (
      <Floatable
        data-testid={testID}
        float={fullscreen}
        onFloat={toggleFullscreen}
      >
        <Box
          sx={{
            display: 'flex',
            width: '100%',
            height: '100%',
            flexDirection: 'column',
          }}
        >
          {fullscreen && <Typography variant='h6'>Brillouin zone</Typography>}
          <Box
            ref={ref}
            sx={{
              flex: 1,
              zIndex: 0,
              minHeight: 0,
              mb: 2,
            }}
          />
          <Box
            sx={{
              pr: 1,
              display: 'flex',
              flexDirection: 'row',
              zIndex: 1,
            }}
          >
            <Actions>
              <Action tooltip='Reset view' onClick={handleReset}>
                <ReplayIcon />
              </Action>
              <Action tooltip='Toggle fullscreen' onClick={toggleFullscreen}>
                {fullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
              </Action>
              <Action tooltip='Capture image' onClick={takeScreencapture}>
                <CameraAltIcon />
              </Action>
            </Actions>
          </Box>
        </Box>
      </Floatable>
    )
  },
)

BrillouinZone.displayName = 'BrillouinZone'

export default BrillouinZone

/*
 * A 3D visualizer for the Brillouin Zone and the k-point path within it.
 */
class BrillouinZoneViewer extends Viewer {
  data: any // The visualized structure
  declare sceneRoot: THREE.Scene // The scene containing the Brillouin zone mesh
  declare sceneInfo: THREE.Scene // The scene containing the overlayed information
  declare root: THREE.Object3D // The root object for main content
  declare info: THREE.Object3D // The root object containing the information overlay
  basis: any // The reciprocal cell basis
  segments: any // The segments
  kpoints: any // The k points
  labelPoints: any // Contains the labels of special k-points
  basisVectors!: THREE.Vector3[]
  B!: THREE.Matrix3

  constructor(
    public hostElement: any,
    options: any = {},
  ) {
    super(hostElement, options)
  }

  setOptions(options: any): void {
    const visualDefaults = {
      basis: {
        font: 'Titillium Web,sans-serif',
        offset: 0.025,
        size: 0.04,
        stroke: {width: 0.06, color: '#000'},
        axis: {color: '#000000'},
        a: {label: 'a', color: '#f44336'},
        b: {label: 'b', color: '#4caf50'},
        c: {label: 'c', color: '#5c6bc0'},
      },
      segments: {color: '#E56400', linewidth: 0.0025},
      faces: {
        color: '#ffffff',
        opacity: 0.7,
        outline: {color: '#999999', width: 0.002},
      },
      kpoints: {
        point: {enabled: true, size: 0.01, color: '#E56400'},
        label: {
          enabled: true,
          font: 'Titillium Web,sans-serif',
          size: 0.035,
          color: '#E56400',
          offset2D: [0, -0.75],
          stroke: {width: 0.06, color: '#000'},
        },
      },
    }

    const controlDefaults = {
      zoom: {enabled: true, speed: 0.2},
      rotation: {enabled: true, speed: 40},
      pan: {enabled: true, speed: 10},
      resetOnDoubleClick: true,
    }

    this.options = merge(cloneDeep(visualDefaults), cloneDeep(options || {}))
    this.controlDefaults = merge(
      cloneDeep(controlDefaults),
      cloneDeep(options?.controls),
    )
    this.applyAppearance()
  }

  /*
   * Paints the structural scene built by `load` using the current
   * `this.options`. Material colors and opacity are updated in place; sprites
   * (whose appearance is baked into a canvas texture) are (re)created on the
   * anchor objects that carry their userData. Safe to call before scenes are
   * set up — early-returns if the scene roots aren't available yet.
   */
  private applyAppearance(): void {
    if (!this.root || !this.info || !this.options) return
    const opts = this.options

    // BZ faces (innermesh + outermesh).
    const group = this.root.getObjectByName('group')
    if (group) {
      for (const name of ['innermesh', 'outermesh']) {
        const mesh = group.getObjectByName(name) as THREE.Mesh | undefined
        if (!mesh) continue
        const material = mesh.material as THREE.MeshPhongMaterial
        material.color.set(opts.faces.color)
        material.opacity = opts.faces.opacity
      }
    }

    // Edges around faces. MeshLineMaterial's shader skips sRGB output
    // encoding, so we pre-encode the color to cancel out the bypass.
    for (const child of this.root.children) {
      if (child.name !== 'edge') continue
      const material = (child as THREE.Mesh).material as any
      material.color.set(opts.faces.outline.color).convertLinearToSRGB()
    }

    // Info-layer materials (segment kpaths, basis axis lines, basis arrows).
    for (const child of this.info.children) {
      switch (child.name) {
        case 'segment': {
          const material = (child as THREE.Mesh).material as any
          material.color.set(opts.segments.color).convertLinearToSRGB()
          break
        }
        case 'basisAxisLine': {
          const material = (child as THREE.Mesh).material as any
          material.color.set(opts.basis.axis.color).convertLinearToSRGB()
          break
        }
        case 'basisArrow': {
          const material = (child as THREE.Mesh).material as any
          material.color.set(opts.basis.axis.color)
          break
        }
      }
    }

    // Sprites: walk anchors and (re)create their sprite child from current
    // options. The anchor itself carries the world-space position; the sprite
    // sits at the anchor's local origin.
    const basisColors = [
      opts.basis.a.color,
      opts.basis.b.color,
      opts.basis.c.color,
    ]
    for (const child of this.info.children) {
      const ud = child.userData as
        | BasisLabelUserData
        | KpointCircleUserData
        | KpointLabelUserData
        | Record<string, never>
      if (!ud || !('type' in ud)) continue
      while (child.children.length) child.remove(child.children[0])
      switch (ud.type) {
        case 'basisLabel': {
          const sprite = this.createLabel(
            new THREE.Vector3(),
            ud.label,
            basisColors[ud.iBasis],
            opts.basis.font,
            opts.basis.size,
            new THREE.Vector2(0, 0),
            opts.basis.stroke.width,
            opts.basis.stroke.color,
          )
          child.add(sprite)
          break
        }
        case 'kpointCircle': {
          if (!opts.kpoints.point.enabled) break
          const sprite = this.createCircle(
            new THREE.Vector3(),
            ud.diameter,
            opts.kpoints.point.color,
          )
          child.add(sprite)
          break
        }
        case 'kpointLabel': {
          if (!opts.kpoints.label.enabled) break
          const sprite = this.createLabel(
            new THREE.Vector3(),
            ud.label,
            opts.kpoints.label.color,
            opts.kpoints.label.font,
            opts.kpoints.label.size,
            new THREE.Vector2().fromArray(opts.kpoints.label.offset2D),
            opts.kpoints.label.stroke.width,
            opts.kpoints.label.stroke.color,
          )
          child.add(sprite)
          break
        }
      }
    }
  }

  /*
   * Overrides the implementation from the base class, as we need two scenes:
   * one for the BZ mesh and another for the information that is laid on top.
   */
  setupScenes(): void {
    this.scenes = []
    this.sceneRoot = new THREE.Scene()
    this.scenes.push(this.sceneRoot)
    this.sceneInfo = new THREE.Scene()
    this.scenes.push(this.sceneInfo)
    this.root = new THREE.Object3D()
    this.sceneRoot.add(this.root)
    this.info = new THREE.Object3D()
    this.sceneInfo.add(this.info)

    this.objects = [this.root, this.info]
  }

  setupLights(): void {
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.3)
    keyLight.position.set(0, 0, 20)
    this.sceneRoot.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xffffff, 2.25)
    fillLight.position.set(-20, 0, -20)
    this.sceneRoot.add(fillLight)

    const backLight = new THREE.DirectionalLight(0xffffff, 1.8)
    backLight.position.set(20, 0, -20)
    this.sceneRoot.add(backLight)

    const ambientLight = new THREE.AmbientLight(0x404040, 27)
    this.sceneRoot.add(ambientLight)
  }

  load(data: any, options?: any): void {
    this.basis = data['basis']
    this.segments = data['segments']
    this.kpoints = data['kpoints']
    if (!this.basis || !this.segments) {
      throw Error('The data given for the Brillouin zone viewer is incomplete.')
    }

    if (options !== undefined) {
      this.setOptions(options)
    }
    const opts = this.options

    if (!isNil(this.info)) {
      this.info.clear()
    }
    if (!isNil(this.root)) {
      this.root.clear()
    }

    const basis = this.basis
    const segments = this.segments
    const kpoints = this.kpoints
    const B = new THREE.Matrix3()
    const a = new THREE.Vector3().fromArray(basis[0])
    const b = new THREE.Vector3().fromArray(basis[1])
    const c = new THREE.Vector3().fromArray(basis[2])
    B.set(a.x, b.x, c.x, a.y, b.y, c.y, a.z, b.z, c.z)
    this.basisVectors = [a, b, c]
    this.B = B
    const I = new THREE.Matrix3().identity()
    const points = []
    const limit = 1
    for (let i = -limit; i <= limit; ++i) {
      for (let j = -limit; j <= limit; ++j) {
        for (let k = -limit; k <= limit; ++k) {
          const multiplier = new THREE.Vector3(i, j, k)
          const point = this.coordinateTransform(this.B, I, multiplier, false)
          points.push(point.toArray())
        }
      }
    }

    const res = voronoi(points)

    // Find the finite cell with center at origin, i.e. the first Brillouin Zone
    let bzVertices: THREE.Vector3[] = []
    for (const cell of res.cells) {
      const vpoints = []
      let finite = true
      let finite2 = true
      for (const index of cell) {
        if (index === -1) {
          finite = false
          break
        }
        const vpoint = res.positions[index]
        for (let j = 0; j < 3; ++j) {
          if (Number.isNaN(vpoint[j])) {
            finite2 = false
            break
          }
        }
        vpoints.push(vpoint)
      }
      if (!finite || !finite2) {
        continue
      }

      const center = new THREE.Vector3(0, 0, 0)
      const vertices = []
      for (let i = 0; i < vpoints.length; ++i) {
        const vertex = new THREE.Vector3().fromArray(vpoints[i])
        vertices.push(vertex)
        center.add(vertex)
      }
      center.divideScalar(vertices.length)

      if (center.length() < 1e-7) {
        bzVertices = vertices
        break
      }
    }

    const {geometry, faces} = getConvexGeometry(bzVertices)

    // BZ faces. Weird hack for achieving translucent surfaces: setting
    // side=DoubleSide on a single mesh will not do. Materials are placeholders
    // — colors and opacity come from applyAppearance().
    const group = new THREE.Group()
    group.name = 'group'
    const meshMaterial = new THREE.MeshPhongMaterial({transparent: true})
    const mesh = new THREE.Mesh(geometry, meshMaterial)
    mesh.name = 'innermesh'
    mesh.material.side = THREE.BackSide
    mesh.renderOrder = 0
    group.add(mesh)
    const mesh2 = new THREE.Mesh(geometry, meshMaterial.clone())
    mesh2.name = 'outermesh'
    mesh2.material.side = THREE.FrontSide
    mesh2.renderOrder = 1
    group.add(mesh2)
    this.root.add(group)

    // Edges as closed loops around each face. Edge width is baked into the
    // vertex positions, so it stays a build-time concern; only the color is
    // updated by applyAppearance().
    const edgeWidth = opts.faces.outline.width
    for (const face of faces) {
      const edgeVertices = []
      for (const vertex of face) {
        let scaledVertex = vertex.clone()
        const length = scaledVertex.length()
        scaledVertex = scaledVertex.multiplyScalar(
          1 + (0.5 * edgeWidth) / length,
        )
        edgeVertices.push(scaledVertex)
      }
      const edgeFlat: number[] = []
      for (const v of edgeVertices) edgeFlat.push(v.x, v.y, v.z)
      const edgeLine = new MeshLine()
      edgeLine.setPoints(edgeFlat)
      const edgeMaterial = new MeshLineMaterial({
        lineWidth: edgeWidth,
        sizeAttenuation: true,
      })
      const edgeMesh = new THREE.Mesh(edgeLine, edgeMaterial)
      edgeMesh.name = 'edge'
      this.root.add(edgeMesh)
    }

    // Basis vectors: dashed line, arrow tip, and a label anchor per axis.
    const basisLabels = [
      opts.basis.a.label,
      opts.basis.b.label,
      opts.basis.c.label,
    ]
    for (let iBasis = 0; iBasis < 3; ++iBasis) {
      const length = 0.7
      const basisVector = basis[iBasis]
      const origin = new THREE.Vector3(0, 0, 0)
      const dir = new THREE.Vector3()
        .fromArray(basisVector)
        .multiplyScalar(length)

      const lineVertices = [origin, dir]
      const lineMaterial = new MeshLineMaterial({
        lineWidth: 0.00075,
        sizeAttenuation: true,
        dashArray: 0.05,
        transparent: true,
        depthTest: false,
      })
      const lineFlat: number[] = []
      for (const v of lineVertices) lineFlat.push(v.x, v.y, v.z)
      const axisLine = new MeshLine()
      axisLine.setPoints(lineFlat)
      const line = new THREE.Mesh(axisLine, lineMaterial)
      line.name = 'basisAxisLine'
      this.info.add(line)

      const arrowGeometry = new THREE.CylinderGeometry(0, 0.003, 0.012, 12)
      const arrowMaterial = new THREE.MeshBasicMaterial()
      const arrow = new THREE.Mesh(arrowGeometry, arrowMaterial)
      arrow.position.copy(dir)
      arrow.lookAt(new THREE.Vector3())
      arrow.rotateX(-Math.PI / 2)
      arrow.name = 'basisArrow'
      this.info.add(arrow)

      // Label anchor: an empty Object3D at the label's world position.
      // applyAppearance() attaches the sprite child.
      const textPos = new THREE.Vector3()
        .copy(dir)
        .multiplyScalar(1 + opts.basis.offset / dir.length())
      const labelAnchor = new THREE.Object3D()
      labelAnchor.position.copy(textPos)
      labelAnchor.name = 'basisLabel'
      const basisLabelData: BasisLabelUserData = {
        type: 'basisLabel',
        iBasis,
        label: basisLabels[iBasis],
      }
      labelAnchor.userData = basisLabelData
      this.info.add(labelAnchor)
    }

    // Segment kpath lines. Currently assumes segments are linear and the
    // segment path is determined by the start and end point.
    const labelPoints = []
    for (let iSegment = 0; iSegment < segments.length; ++iSegment) {
      const kpathVertices = []
      const segment = segments[iSegment]
      for (const kpoint of segment) {
        const kpointScaled = new THREE.Vector3().fromArray(kpoint)
        const kpointCart = this.coordinateTransform(
          this.B,
          I,
          kpointScaled,
          false,
        )
        // The point is pushed twice because it looks nicer that way for some reason...
        kpathVertices.push(kpointCart)
        kpathVertices.push(kpointCart)
        labelPoints.push(kpointCart)
      }
      const kpathFlat: number[] = []
      for (const v of kpathVertices) kpathFlat.push(v.x, v.y, v.z)
      const kpathLine = new MeshLine()
      kpathLine.setPoints(kpathFlat)
      const kpathMaterial = new MeshLineMaterial({
        lineWidth: opts.segments.linewidth,
        sizeAttenuation: true,
      })
      const kpath = new THREE.Mesh(kpathLine, kpathMaterial)
      kpath.name = 'segment'
      this.info.add(kpath)
    }

    // Dummy geometry used by `align` to orient the view to show segments nicely.
    this.labelPoints = new THREE.Object3D()
    for (const point of labelPoints) {
      const labelObject = new THREE.Object3D()
      labelObject.position.copy(point)
      this.labelPoints.add(labelObject)
    }
    this.info.add(this.labelPoints)

    // Kpoint anchors (circles + labels). Sprites are attached by
    // applyAppearance() so a later setOptions() can re-create them cleanly.
    if (kpoints) {
      for (const kpoint of kpoints) {
        const label = kpoint[0]
        const kpointScaled = new THREE.Vector3().fromArray(kpoint[1])
        const kpointCartesian = this.coordinateTransform(
          this.B,
          I,
          kpointScaled,
          false,
        )

        const circleAnchor = new THREE.Object3D()
        circleAnchor.position.copy(kpointCartesian)
        circleAnchor.name = 'kpointCircle'
        const circleData: KpointCircleUserData = {
          type: 'kpointCircle',
          diameter: opts.kpoints.point.size,
        }
        circleAnchor.userData = circleData
        this.info.add(circleAnchor)

        const labelAnchor = new THREE.Object3D()
        labelAnchor.position.copy(kpointCartesian)
        labelAnchor.name = 'kpointLabel'
        const labelData: KpointLabelUserData = {
          type: 'kpointLabel',
          label,
        }
        labelAnchor.userData = labelData
        this.info.add(labelAnchor)
      }
    }

    // Paint the freshly-built structural scene with the current options.
    this.applyAppearance()
  }

  fit(margin = 0): void {
    const mesh = this.root.getObjectByName('group').getObjectByName('outermesh')
    this.root.updateMatrixWorld()
    const vertices = []
    const verticesArray = mesh.geometry.attributes.position.array
    const nVertices = verticesArray.length / 3
    for (let i = 0; i < nVertices; ++i) {
      vertices.push(new THREE.Vector3().fromArray(verticesArray, i * 3))
    }

    const worldPos = []
    for (let i = 0; i < nVertices; ++i) {
      const pos = vertices[i]
      worldPos.push(mesh.localToWorld(pos))
    }
    this.fitViewToPoints(worldPos, margin)
  }

  align(alignments: string[][]): void {
    const segmentVector = new THREE.Vector3()
    const nPoints = this.labelPoints.children.length
    for (let i = 0; i < nPoints; ++i) {
      const segmentPoint = this.labelPoints.children[i]
      segmentVector.add(segmentPoint.getWorldPosition(new THREE.Vector3()))
    }

    const directions = {
      a: this.basisVectors[0].clone(),
      '-a': this.basisVectors[0].clone().negate(),
      b: this.basisVectors[1].clone(),
      '-b': this.basisVectors[1].clone().negate(),
      c: this.basisVectors[2].clone(),
      '-c': this.basisVectors[2].clone().negate(),
      segments: segmentVector,
    }

    super.alignView(alignments, directions)
  }

  createCircle(
    position: THREE.Vector3,
    diameter: number,
    color: string,
  ): THREE.Object3D {
    const canvas = document.createElement('canvas')
    const size = 256
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')!

    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI)
    ctx.fillStyle = color
    ctx.fill()

    const texture = new THREE.Texture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.needsUpdate = true
    const material = new THREE.SpriteMaterial({map: texture})
    const sprite = new THREE.Sprite(material)
    sprite.scale.set(diameter, diameter, 1)

    const labelRoot = new THREE.Object3D()
    labelRoot.position.copy(position)
    labelRoot.add(sprite)

    return labelRoot
  }
}

const Actions = LegacyActions as React.ComponentType<{children?: ReactNode}>
const Action = LegacyAction as React.ComponentType<{
  tooltip: string
  onClick: () => void
  children?: ReactNode
}>

const fitMargin = 0.06

type BasisLabelUserData = {
  type: 'basisLabel'
  iBasis: number
  label: string
}

type KpointCircleUserData = {
  type: 'kpointCircle'
  diameter: number
}

type KpointLabelUserData = {
  type: 'kpointLabel'
  label: string
}
