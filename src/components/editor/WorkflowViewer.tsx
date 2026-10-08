import {
  Box,
  FormControl,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
} from '@mui/material'
import {useQueryClient} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'
import * as d3 from 'd3'
import {isPlainObject} from 'lodash-es'
import React, {MouseEvent, useEffect, useMemo, useRef, useState} from 'react'
import {useResizeDetector} from 'react-resize-detector'

import {getWorkflowOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {AbstractItem} from '../../components/layout/Layout'
import {
  ClearIcon,
  DownloadIcon,
  LabelIcon,
  LabelOffIcon,
  PlayArrowIcon,
  ReplayIcon,
  StopIcon,
  UndoIcon,
} from '../../components/misc/icons'
import {apiBase} from '../../legacy/config'
import {useAsyncError} from '../../legacy/hooks'
import {
  createEntryUrl,
  refType,
  resolveInternalRef,
  resolveNomadUrlNoThrow,
} from '../../legacy/utils'
import {Archive} from '../../models/archive'
import {MSectionResponse} from '../../models/graphResponseModels'
import useEntry from '../../pages/entry/EntryContext'
import {useArchiveProperty} from '../archive/useArchive'

type FetchArchiveByEntryId = (
  entryId: string,
) => Promise<MSectionResponse | null | undefined>

type GraphNode = {
  id?: number | string
  name?: string | null
  section?: string | TaskSection
  sectionType?: string
  path?: string
  archive?: MSectionResponse | undefined
  url?: string
  entryId?: string
  uploadId?: string
  color?: string
  nChildren?: number
  type?: string
  index?: number
  parent?: GraphNode | null
  total?: number
  nodes?: GraphNode[] | null
  links?: GraphLink[] | null
  children?: GraphNode[] | null
  size?: number
  x?: number
  y?: number
  r?: number
  fx?: number | null
  fy?: number | null
  _name?: string
  _type?: string
  _nodes?: GraphNode[]
  _links?: GraphLink[]
}

type GraphLink = {
  id?: number | string
  source: GraphNode
  target: GraphNode
  label: string | null
  dashed?: boolean
}

type TaskSection = {
  [key: string]: unknown
  name?: string
  task?: string
  inputs?: GraphNode[]
  outputs?: GraphNode[]
  tasks?: GraphNode[]
}

type QueryParams = {
  sectionKeys: string[]
  maxNodes?: number
  resolveIndices?: {
    [key: string]: number[] | null
  }
}

type LayoutConfig = {
  height: number
  width: number
  margin: {top: number; bottom: number; left: number; right: number}
  circleRadius: number
  markerWidth: number
  scaling: number
  color: {
    text: string
    outline: string
    link: string
    linkHigh: string
    workflow: string
    task: string
    outlineHigh: string
    input: string
    output: string
  }
  shape: {
    input: string
    workflow: string
    task: string
    output: string
  }
}

type GraphProps = {
  source: GraphNode
  query: QueryParams
  fetchArchiveByEntryId?: FetchArchiveByEntryId
  layout?: Partial<LayoutConfig>
  setCurrentNode: (node: GraphNode | null) => void
  setShowLegend: (show: boolean) => void
  setEnableForce: (enable: boolean) => void
}

type WorkflowProps = {
  archive?: MSectionResponse
}

/** Workflow references are the only targets that the viewer expands. */
export const isWorkflowReference = (reference?: string): boolean =>
  typeof reference === 'string' && /(?:^|[/#])workflow2\/?$/.test(reference)

const resolveInternalRefSafely = (
  reference: string,
  archive?: MSectionResponse,
) => {
  try {
    return resolveInternalRef(reference, archive)
  } catch {
    return undefined
  }
}

const withFallbackMetadata = (
  archive: MSectionResponse | undefined,
  uploadId?: string,
  entryId?: string,
): MSectionResponse | undefined => {
  if (!archive) return archive

  const metadata = (archive.metadata || {}) as Record<string, unknown>
  return {
    ...archive,
    metadata: {
      ...metadata,
      ...(!metadata.upload_id && uploadId ? {upload_id: uploadId} : {}),
      ...(!metadata.entry_id && entryId ? {entry_id: entryId} : {}),
    },
  }
}

const isResolvedArchiveReference = (reference: any) =>
  Boolean(
    reference?.isResolved &&
      reference.type === refType.archive &&
      reference.uploadId &&
      reference.entryId,
  )

// resolves an archive section from path
export const resolveSection = async (
  source: GraphNode,
  query: QueryParams,
  fetchArchiveByEntryId?: FetchArchiveByEntryId,
): Promise<GraphNode | null | undefined> => {
  if (isPlainObject(source.section)) {
    // already resolved
    return source
  }

  let path: string =
    typeof source.path === 'string' ? source.path : (source.section as string) || '/'

  let archive = withFallbackMetadata(
    source.archive,
    source.uploadId,
    source.entryId,
  )

  const currentMetadata = archive?.metadata as
    | {upload_id?: string; entry_id?: string}
    | undefined
  const currentUploadId = source.uploadId || currentMetadata?.upload_id
  const currentEntryId = source.entryId || currentMetadata?.entry_id
  const referenceBase =
    currentUploadId && currentEntryId
      ? createEntryUrl(apiBase, currentUploadId, currentEntryId)
      : currentUploadId
        ? `${apiBase}/uploads/${currentUploadId}`
        : apiBase
  const resolvedReference = await resolveNomadUrlNoThrow(path, referenceBase)
  const targetsCurrentArchive = Boolean(
    currentEntryId &&
      resolvedReference?.entryId === currentEntryId &&
      (!currentUploadId ||
        !resolvedReference?.uploadId ||
        resolvedReference.uploadId === currentUploadId),
  )

  if (isResolvedArchiveReference(resolvedReference) && !targetsCurrentArchive) {
    archive = undefined
    if (fetchArchiveByEntryId && isWorkflowReference(path)) {
      archive =
        (await fetchArchiveByEntryId(resolvedReference.entryId)) || undefined
    }
    archive = withFallbackMetadata(
      archive || ({} as MSectionResponse),
      resolvedReference.uploadId || currentUploadId,
      resolvedReference.entryId,
    )
  }
  let section
  if (isResolvedArchiveReference(resolvedReference)) {
    path = resolvedReference.path || '/'
  }
  if (
    typeof source.section === 'string' &&
    isWorkflowReference(source.section)
  ) {
    section = resolveInternalRefSafely(path, archive)
  } else {
    section = source.section
      ? source.path
      : resolveInternalRefSafely(path, archive)
  }

  if (!section) return

  const baseUrl = createEntryUrl(
    apiBase,
    (archive?.metadata as {upload_id: string})?.upload_id,
    (archive?.metadata as {entry_id: string})?.entry_id,
  )
  const match = path.match('.*/([^/]+)/(\\d+)$')

  const sectionKeys = query.sectionKeys || []
  const nChildren = (section: TaskSection) =>
    sectionKeys
      .map((key) => {
        const value = section[key as keyof TaskSection]
        return Array.isArray(value) ? value.length : 0
      })
      .reduce((a, b) => a + b)
  if (section.task && isWorkflowReference(section.task)) {
    const task = await resolveSection(
      {path: section.task, archive: archive},
      query,
      fetchArchiveByEntryId,
    )
    if (task?.section) {
      const taskSection = task.section as TaskSection
      const sectionWithOverrides = {
        ...taskSection,
        inputs:
          section.inputs && section.inputs.length
            ? section.inputs
            : taskSection.inputs,
        outputs:
          section.outputs && section.outputs.length
            ? section.outputs
            : taskSection.outputs,
      }
      return {
        ...task,
        section: sectionWithOverrides,
        nChildren: nChildren(sectionWithOverrides),
      }
    }
  }

  return {
    name: section.name,
    section: section,
    sectionType: match ? match[1] : path.split('/').pop(),
    path: path,
    archive: source.section ? undefined : archive,
    url: [baseUrl, path].join('#'),
    entryId: (archive?.metadata as {entry_id: string})?.entry_id,
    uploadId: (archive?.metadata as {upload_id: string})?.upload_id,
    color: section.color,
    nChildren: nChildren(section),
  }
}

const range = (start: number, stop: number): number[] =>
  Array.from(
    Array(stop - start)
      .fill(start)
      .map((n, i) => n + i),
  )

// get current nodes to render
const getNodes = async (
  source: GraphNode,
  query: QueryParams,
  fetchArchiveByEntryId?: FetchArchiveByEntryId,
): Promise<GraphNode[]> => {
  let {maxNodes} = query
  const {resolveIndices, sectionKeys} = query

  let nodes: GraphNode[] = source.nodes || []
  if (nodes.length && !resolveIndices) return nodes

  if (!maxNodes) maxNodes = 7

  const resolved = await resolveSection(source, query, fetchArchiveByEntryId)
  if (!resolved) return nodes
  const parent = resolved.section
  if (!parent) return nodes

  nodes = []
  const archive = resolved.archive
  for (const key of sectionKeys) {
    let children = ((parent as TaskSection)[key] || []) as
      | GraphNode
      | GraphNode[]
    if (!Array.isArray(children)) children = [children]
    const nChildren = children.length

    let sectionIndices = range(0, nChildren)
    if (resolveIndices && resolveIndices[key]) {
      sectionIndices = resolveIndices[key] || sectionIndices
    } else if (maxNodes < nChildren) {
      const mid = Math.floor(maxNodes / 2)
      // show first and last few nodes
      sectionIndices = [...range(0, mid), ...range(nChildren - mid, nChildren)]
    }

    for (const index of sectionIndices) {
      const child = children[index]
      if (!child) continue

      let path: GraphNode | string = child
      if (!child.section) path = `${source.path}/${key}/${index}`
      const section = await resolveSection(
        {section: child.section, path: path as string, archive: archive},
        query,
        fetchArchiveByEntryId,
      )
      if (!section) continue

      section.name = child.name
      section.type = key
      section.index = index
      section.parent = source
      section.total = nChildren
      nodes.push(section as GraphNode)
    }
  }

  return nodes
}

const getUrlIndexMaximums = (urls: string[]): Map<string, number> => {
  const maximums = new Map<string, number>()
  urls.forEach((url) => {
    const segments = url.split('/')
    segments.forEach((segment, index) => {
      if (!/^\d+$/.test(segment)) return
      const key = segments.slice(0, index).join('/')
      maximums.set(key, Math.max(maximums.get(key) ?? -1, Number(segment)))
    })
  })
  console.log('MMMM', maximums)
  return maximums
}

// Workflow graph responses keep link targets unresolved, so infer list bounds
// from the sibling references that are present in the graph. This makes aliases
// such as `system/-1` and `system/0` comparable without fetching full sections.
const normalizeUrlIndices = (
  url: string | undefined,
  maximums: Map<string, number>,
): string | undefined => {
  if (!url) return url

  const segments = url.split('/')
  return segments
    .map((segment, index) => {
      if (!/^-\d+$/.test(segment)) return segment
      const maximum = maximums.get(segments.slice(0, index).join('/'))
      if (maximum === undefined) return segment
      const normalized = maximum + 1 + Number(segment)
      return normalized >= 0 ? String(normalized) : segment
    })
    .join('/')
}

const collectNodeUrls = (nodes: GraphNode[]): string[] => {
  const urls: string[] = []
  const visited = new Set<GraphNode>()
  const visit = (node: GraphNode) => {
    if (visited.has(node)) return
    visited.add(node)
    if (node.url) urls.push(node.url)
    node.nodes?.forEach(visit)
  }
  nodes.forEach(visit)
  return urls
}

// get links between nodes
const getLinks = async (
  source: GraphNode,
  query: QueryParams,
  fetchArchiveByEntryId?: FetchArchiveByEntryId,
): Promise<GraphLink[] | undefined> => {
  if (source.links) return source.links

  const nodes = source.nodes
  if (!nodes) return

  const links: GraphLink[] = []
  for (const node of nodes) {
    if (node.type === 'tasks') {
      node.nodes = await getNodes(node, query, fetchArchiveByEntryId)
    }
  }

  const urlIndexMaximums = getUrlIndexMaximums(collectNodeUrls(nodes))
  const normalizeUrl = (url?: string) =>
    normalizeUrlIndices(url, urlIndexMaximums)

  const isLinked = (source: GraphNode, target: GraphNode): boolean => {
    if (source.url === target.url) return false

    const inputs = []
    if (target.type === 'tasks' && target.nodes) {
      inputs.push(
        ...target.nodes
          .filter((node) => node.type && node.type.startsWith('inputs'))
          .map((node) => normalizeUrl(node.url)),
      )
    } else {
      inputs.push(normalizeUrl(target.url))
    }

    if (inputs.includes(normalizeUrl(source.url))) return true

    const outputs = []
    if (source.type === 'tasks' && source.nodes) {
      outputs.push(
        ...source.nodes
          .filter((node) => node.type === 'outputs')
          .map((node) => normalizeUrl(node.url)),
      )
    } else {
      outputs.push(normalizeUrl(source.url))
    }

    if (outputs.includes(normalizeUrl(target.url))) return true

    let linked = false
    for (const output of outputs) {
      if (!output) continue
      if (inputs.includes(output)) {
        linked = true
        break
      }
    }
    return linked
  }

  // links from inputs to source
  const inputs = nodes.filter(
    (node) => node.type && node.type.startsWith('inputs') && node.url,
  )
  inputs.forEach((input) => {
    links.push({source: input, target: source, label: null})
  })
  // links from source to outputs
  const outputs = nodes.filter((node) => node.type === 'outputs' && node.url)
  outputs.forEach((output) => {
    links.push({source: source, target: output, label: null})
  })

  // source and target are linked if any of the outputs of source or source itself is any of the
  // inputs of target or target itself
  for (const source of ['inputs', 'tasks']) {
    for (const target of ['outputs', 'tasks']) {
      const sourceNodes = nodes.filter(
        (node) => node.type && node.type.startsWith(source) && node.url,
      )
      const targetNodes = nodes.filter(
        (node) => node.type === target && node.url,
      )
      sourceNodes.forEach((sourceNode) => {
        targetNodes.forEach((targetNode) => {
          if (isLinked(sourceNode, targetNode)) {
            let label: string | null = ''
            if (source === 'inputs') {
              label = null
            } else if (target === 'outputs') {
              label = null
            } else {
              label = 'Click to see how tasks are linked'
            }
            links.push({source: sourceNode, target: targetNode, label: label})
          }
        })
      })
    }
  }

  // add pseudo link for serial tasks where the intermediate tasks were filtered out
  const tasks = nodes.filter((node) => node.type === 'tasks' && node.url)
  tasks.forEach((task, index) => {
    const nextTask = tasks[index + 1]
    if (
      nextTask &&
      nextTask?.index &&
      task?.index &&
      nextTask.index - task.index > 1
    ) {
      links.push({
        source: task,
        target: nextTask,
        label: 'Intermediate link',
        dashed: true,
      })
    }
  })

  return links
}

const downloadSVG = (svgId: string, filename: string): void => {
  const svgElement = document.getElementById(svgId) as SVGSVGElement | null
  svgElement?.setAttribute('width', '100%')
  if (!svgElement) {
    return
  }

  // Add the xmlns attribute if missing to ensure valid SVG
  if (!svgElement.getAttribute('xmlns')) {
    svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  }

  const svgData = svgElement.outerHTML

  // Create a Blob from SVG
  const blob = new Blob([svgData], {type: 'image/svg+xml'})

  // Create a URL for the Blob
  const url = URL.createObjectURL(blob)
  // Create a temporary <a> element to trigger download
  const link = document.createElement('a')
  link.href = url
  link.download = filename

  // Append the link to the body, click it, and then remove it
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  // Clean up the URL object to free memory
  URL.revokeObjectURL(url)
}

const Graph: React.FC<GraphProps> = React.memo(
  ({
    source,
    query,
    fetchArchiveByEntryId,
    layout,
    setCurrentNode,
    setShowLegend,
    setEnableForce,
  }) => {
    const svgRef = useRef<SVGSVGElement>(null)
    const navigate = useNavigate()
    const asyncError = useAsyncError()
    const {width, height, ref} = useResizeDetector()
    const finalLayout: LayoutConfig = useMemo(() => {
      const defaultLayout: LayoutConfig = {
        height: height || 300,
        width: width || 1020,
        margin: {top: 60, bottom: 60, left: 40, right: 40},
        circleRadius: 30,
        markerWidth: 5,
        scaling: 0.35,
        color: {
          text: '#6E7A8A',
          outline: '#6E7A8A',
          link: '#6E7A8A',
          linkHigh: '#A31330',
          workflow: '#1E40AF',
          task: '#1E40AF',
          outlineHigh: '#1E88E5',
          input: '#1E3A8A',
          output: '#004D40',
        },
        shape: {
          input: 'circle',
          workflow: 'rect',
          task: 'rect',
          output: 'circle',
        },
      }
      return {...defaultLayout, ...layout}
    }, [layout, width, height])

    // D3 subscriptions are released explicitly in the cleanup below with `.on(event, null)`.
    // oxlint-disable-next-line react-doctor/effect-needs-cleanup
    useEffect(() => {
      const {
        width: maxWidth,
        height: maxHeight,
        markerWidth,
        scaling,
        color,
      } = finalLayout
      const nodeShape = finalLayout.shape
      const whRatio = 1.7
      const trueRatio = maxWidth / maxHeight
      const legendSize = 15

      // Calculate final width and height respecting whRatio
      let finalWidth: number, finalHeight: number
      if (trueRatio > whRatio) {
        // Container is wider than desired ratio, constrain by height
        finalHeight = maxHeight
        finalWidth = finalHeight * whRatio
      } else {
        // Container is narrower than desired ratio, constrain by width
        finalWidth = maxWidth
        finalHeight = finalWidth / whRatio
      }

      const width = finalWidth
      const height = finalHeight
      const scaleFactor = width / maxWidth
      const xOffset = (maxWidth * (1 - scaleFactor)) / 2

      const svg = d3.select<SVGSVGElement, unknown>(
        svgRef.current as SVGSVGElement,
      )
      svg.selectAll('g').remove()
      svg.selectAll('defs').remove()

      const inOutColor = d3.interpolateRgb(color.input, color.output)(0.5)

      let nodes: GraphNode[] = []
      let node: d3.Selection<SVGGElement, GraphNode, SVGGElement, unknown>
      let line: d3.Selection<SVGPathElement, GraphLink, SVGGElement, unknown>
      let lineB: d3.Selection<SVGPathElement, GraphLink, SVGGElement, unknown>
      let id = 0
      let view: [number, number, number]
      let focus: GraphNode | null
      let previousNode: GraphNode | 'root' | undefined = 'root'
      let root: GraphNode | null = null
      const dquery: QueryParams = {...query, resolveIndices: {}}
      let currentNode: GraphNode | null = root
      let hasError = false
      let enableForce = false
      let dragged = false
      let zoomTransform = d3.zoomIdentity
      zoomTransform = zoomTransform.translate(xOffset, 0)

      const isWorkflow = (d: GraphNode): boolean => {
        if (d.sectionType && d.sectionType.startsWith('workflow')) return true
        const tasks = (d.nodes || []).filter((n) => n.type === 'tasks')
        return tasks.length > 0
      }

      const isRoot = (d: GraphNode): boolean => {
        const rootSections = ['data']
        return rootSections.includes(d.sectionType as string)
      }

      const nodeColor = (d: GraphNode): string => {
        if (d.color) return d.color
        if (d.type === 'link') return '#ffffff'
        if (isWorkflow(d)) return color.workflow
        if (d.type === 'tasks') return color.task
        if (d.type === 'inputs-outputs') return inOutColor
        return d.type === 'inputs' ? color.input : color.output
      }

      const trimName = (name?: string): string | undefined => {
        return name && name.length > 25 ? `${name.substring(0, 22)}...` : name
      }

      svg.attr('width', width).attr('height', height)

      svg
        .append('g')
        .attr('class', 'svgGroup')
        .attr('transform', `translate(${xOffset}, 0)`)

      const svgGroup = svg.select('.svgGroup')

      svg.append('defs').attr('class', 'defs')

      const addLinkMarkers = (links: GraphLink[]) => {
        svg
          .select('.defs')
          .selectAll('marker')
          .exit()
          .remove()
          .data(links.map((link) => link.id))
          .enter()
          .append('marker')
          .attr('class', (d) => `marker-${d}`)
          .attr('id', String)
          .attr('viewBox', '0 -5 10 10')
          .attr('refX', 0)
          .attr('refY', 0)
          .attr('markerWidth', markerWidth)
          .attr('markerHeight', markerWidth)
          .attr('xoverflow', 'visible')
          .attr('orient', 'auto')
          .style('fill', color.link)
          .attr('fill-opacity', 0.5)
          .append('path')
          .attr('d', 'M0,-5L10,0L0,5')
      }

      svg
        .append('g')
        .attr('class', 'legend')
        .attr('visibility', 'hidden')
        .attr('transform', `translate(${xOffset}, 0)`)

      const legend = svg.select('.legend')

      // legend.remove()

      const addLegend = (label: string, index: number) => {
        const gLegend = legend.append('g')
        const shape = nodeShape[label as keyof typeof nodeShape]
        const icon = gLegend.append(shape)
        const dx = width / 8
        const x = width / 2 + dx * index - dx
        const y = height - legendSize * 3

        if (shape === 'rect') {
          icon
            .attr('width', legendSize * whRatio)
            .attr('height', legendSize)
            .attr('rx', legendSize * 0.1)
            .attr('x', x - (legendSize * whRatio) / 2)
            .attr('y', y - legendSize / 2)
        } else {
          icon
            .attr('r', legendSize / 2)
            .attr('cx', x)
            .attr('cy', y)
        }
        icon.attr(
          'fill',
          nodeColor({type: label + 's', sectionType: label + 's'}),
        )

        gLegend
          .append('text')
          .attr('class', 'text')
          .text(label)
          .style('text-anchor', 'middle')
          .attr('x', x)
          .attr('y', y + legendSize * 1.2)
          .style('alignment-baseline', 'middle')
      }

      // add legend
      legend
        .append('path')
        .attr('d', () => {
          const line = d3
            .line<[number, number]>()
            .x((d) => d[0])
            .y((d) => d[1])
          const start = width / 4
          return line([
            [start + 70, height - legendSize * 4],
            [3 * start, height - legendSize * 4],
            [3 * start, height - legendSize * 1],
            [start, height - legendSize * 1],
            [start, height - legendSize * 4],
            [start + 10, height - legendSize * 4],
          ])
        })
        .attr('stroke', color.link)
        .attr('stroke-width', 0.5)
        .attr('fill', 'none')
      legend
        .append('text')
        .text('Legend')
        .attr('class', 'text')
        .attr('font-weight', 'bold')
        .attr('x', width / 4 + 40)
        .attr('y', height - legendSize * 4)

      const legendLabels = Object.keys(nodeShape).filter(
        (key) => key !== 'workflow',
      )
      legendLabels.forEach((label, index) => addLegend(label, index))

      // add zoom
      const zoomBehaviors = d3.zoom<SVGSVGElement, unknown>()
      zoomBehaviors.on(
        'zoom',
        (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
          zoomTransform = event.transform
          svgGroup.attr('transform', zoomTransform.toString())
        },
      )

      svg.call(zoomBehaviors)
      svg.call(zoomBehaviors.transform, zoomTransform)

      // set zoom factor to <1 inorder to see the inputs and outputs
      const zoomF = (r: number): number => (width * scaling) / r

      // add force directed behavior for tasks inside box
      const simulation = d3
        .forceSimulation<GraphNode>()
        .force(
          'link',
          d3
            .forceLink<GraphNode, GraphLink>()
            .id((d) => d.id as number | string),
        )
        .force('charge', d3.forceManyBody<GraphNode>())
        .velocityDecay(0.2)
        .alphaDecay(0.2)

      // add drag
      const dragBehaviors = d3.drag<SVGGElement, GraphNode>()
      dragBehaviors
        .on(
          'drag',
          (
            event: d3.D3DragEvent<SVGGElement, GraphNode, GraphNode>,
            d: GraphNode,
          ) => {
            if (!d.parent || d.id === nodes[0]?.id) return
            const sourceEvent = event.sourceEvent
            const k = zoomF(view[2])
            const x =
              ((sourceEvent.offsetX - zoomTransform.x) / zoomTransform.k -
                width / 2) /
                k +
              view[0]
            const y =
              ((sourceEvent.offsetY - zoomTransform.y) / zoomTransform.k -
                height / 2) /
                k +
              view[1]
            if (enableForce) {
              d.fx = x
              d.fy = y
            } else {
              d.x = x
              d.y = y
              zoomTo(view)
            }
          },
        )
        .on('start', () => {
          if (!enableForce) return
          simulation.alphaTarget(0.7).restart()
        })
        .on(
          'end',
          (
            event: d3.D3DragEvent<SVGGElement, GraphNode, GraphNode>,
            d: GraphNode,
          ) => {
            dragged = true
            if (!enableForce) return
            simulation.alphaTarget(0)
            d.fx = null
            d.fy = null
          },
        )

      const gNode = svgGroup
        .append('g')
        .attr('class', 'node')
        .attr('cursor', 'pointer')
        .attr('pointer-events', 'all')

      const gLink = svgGroup
        .append('g')
        .attr('class', 'link')
        .attr('cursor', 'default')
        .attr('pointer-events', 'all')
        .attr('stroke', color.link)

      const setNodesPosition = (root: GraphNode) => {
        // layout root and its nodes horizontally from inputs (left) root and tasks (middle)
        // and outputs (right)
        if (!root.nodes || root.children) return

        const circleRadius = (root.r || 1) / 12
        const dx = circleRadius * 4
        const fx = 1.4
        const tasks = root.nodes.filter((node) => node.type === 'tasks')
        root.children = tasks
        // tasks are arranged in a circle inside the parent workflow
        tasks.forEach((node, index) => {
          const theta = (2 * Math.PI * index) / tasks.length - Math.PI / 4
          node.r = Math.sqrt(node.size || 1) * circleRadius * 1.4
          const r = (root.r || 1) - node.r
          node.x = -r * 0.95 * Math.cos(theta) * whRatio + (root.x || 0)
          node.y =
            -r *
              (theta < 0 || theta > Math.PI ? 0.95 : 0.85) *
              Math.sin(theta) +
            (root.y || 0)
        })

        // inputs left
        const inputs = root.nodes.filter((node) => node.type === 'inputs')
        let offsetX = ((inputs.length - 1) * dx) / 2
        inputs.forEach((node, index) => {
          node.y = index * dx - offsetX + (root.y || 0)
          node.x = -(root.r || 1) * fx * whRatio + (root.x || 0)
          node.r = circleRadius
        })

        // inputs-outputs top
        const inouts = root.nodes.filter(
          (node) => node.type === 'inputs-outputs',
        )
        offsetX = (inouts.length - 1) * dx
        inouts.forEach((node, index) => {
          node.x = index * dx * 2 - offsetX + (root.x || 0)
          node.y = -(root.r || 1) * fx + (root.y || 0)
          node.r = circleRadius
        })

        // outputs right
        const outputs = root.nodes.filter((node) => node.type === 'outputs')
        offsetX = ((outputs.length - 1) * dx) / 2
        outputs.forEach((node, index) => {
          node.y = index * dx - offsetX + (root.y || 0)
          node.x = (root.r || 1) * whRatio * fx + (root.x || 0)
          node.r = circleRadius
        })
        root.nodes = [...inputs, ...inouts, ...root.children, ...outputs]
      }

      const fLink = (
        n1: {x: number; y: number; r: number},
        n2: {x: number; y: number; r: number},
      ) => {
        let vx = n2.x - n1.x
        let vy = n2.y - n1.y
        const vr = Math.sqrt(vx * vx + vy * vy)
        const sin = vy / vr
        const cos = vx / vr
        const sx = vy
          ? Math.max(-1, Math.min(cos / sin, 1)) * Math.sign(sin)
          : Math.sign(vx)
        const sy = vx
          ? Math.max(-1, Math.min(sin / cos, 1)) * Math.sign(cos)
          : Math.sign(vy)
        const targetR = (f: number) => Math.abs(n2.r) * f
        let offsetxt: number,
          offsetyt: number,
          offsetxs: number,
          offsetys: number

        if (n1.r > 0) {
          // offset from edge of circle
          offsetxs = cos * n1.r
          offsetys = sin * n1.r
        } else {
          // offset from edge of square
          offsetxs = -sx * n1.r * whRatio
          offsetys = -sy * n1.r
        }
        if (n2.r > 0) {
          // offset to edge of circle
          offsetxt = cos * targetR(1)
          offsetyt = sin * targetR(1)
        } else {
          // offset to edge of square
          offsetxt = sx * targetR(whRatio)
          offsetyt = sy * targetR(1)
        }
        const source = {x: n1.x + offsetxs, y: n1.y + offsetys}
        const target = {x: n2.x - offsetxt, y: n2.y - offsetyt}
        vx = target.x - source.x
        vy = target.y - source.y
        const line = d3
          .line<[number, number]>()
          .x((d) => d[0])
          .y((d) => d[1])
        // .curve(d3.curveBasis)
        const points: [number, number][] = [[source.x, source.y]]
        if (Math.abs(vx) > Math.abs(vy)) {
          target.x = target.x - markerWidth * 2 * Math.sign(vx)
          // points.push([source.x + vx / 2, source.y])
          // points.push([source.x + vx / 2, target.y])
        } else {
          target.y = target.y - markerWidth * 2 * Math.sign(vy)
          // points.push([source.x, source.y + vy / 2])
          // points.push([target.x, source.y + vy / 2])
        }
        points.push([target.x, target.y])
        return line(points)
      }

      const zoomTo = (v: [number, number, number]) => {
        if (!node) return

        // for elementary tasks, set radius to 1/6
        const k = zoomF(v[2])
        const rk = (node: GraphNode) => {
          return node.id === focus?.id && !isWorkflow(node) ? 1 / 6 : 1
        }
        const bound = (d: GraphNode): [number, number] => {
          let x = ((d.x || 0) - v[0]) * k + width / 2
          let y = ((d.y || 0) - v[1]) * k + height / 2
          const s = 0.8 * scaling
          if (d.type === 'tasks' && d.id !== source.id) {
            x = Math.min(Math.max(x, s * width), (1 - s) * width)
            y = Math.min(Math.max(y, s * height), (1 - s) * height)
          }
          return [x, y]
        }

        const translate = (node: GraphNode) => {
          const isCircle = ['inputs', 'outputs', 'inputs-outputs'].includes(
            node.type as string,
          )
          const dr = (node.r || 1) * rk(node) * k
          const [x, y] = bound(node)
          return {
            x: x,
            y: y,
            r: isCircle ? dr : -dr,
            type: node.type,
            id: node.id,
          }
        }

        view = v
        node.attr('transform', (d: GraphNode) => {
          const [x, y] = bound(d)
          return `translate(${x},${y})`
        })
        node
          .selectAll<SVGCircleElement, GraphNode>('circle')
          .attr('r', (d: GraphNode) => (d.r || 1) * rk(d) * k)
        node
          .selectAll<SVGRectElement, GraphNode>('rect')
          .attr('x', (d: GraphNode) => -(d.r || 1) * rk(d) * k * whRatio)
          .attr('y', (d: GraphNode) => -(d.r || 1) * rk(d) * k)
          .attr('rx', (d: GraphNode) => (d.r || 1) * rk(d) * k * 0.05)
          .attr('width', (d: GraphNode) => (d.r || 1) * 2 * rk(d) * k * whRatio)
          .attr('height', (d: GraphNode) => (d.r || 1) * 2 * rk(d) * k)

        line.attr('d', (d: GraphLink) => {
          return fLink(translate(d.source), translate(d.target))
        })

        lineB.attr('d', (d: GraphLink) => {
          return fLink(translate(d.source), translate(d.target))
        })

        node
          .selectAll<SVGTextElement, GraphNode>('text')
          .attr('y', (d: GraphNode) => -1.2 * (d.r || 1) * rk(d) * k)
      }

      const zoom = (d: GraphNode) => {
        focus = d
        if (!focus) return
        const transition = svg
          .transition()
          .duration(500)
          .tween('zoom', () => {
            const i = d3.interpolateZoom(view, [
              focus?.x || 0,
              focus?.y || 0,
              (focus?.r || 1) * 2,
            ])
            return (t: number) => zoomTo(i(t))
          })

        node
          .selectAll<SVGTextElement, GraphNode>('text')
          .transition(
            transition as unknown as d3.Transition<
              d3.BaseType,
              unknown,
              null,
              undefined
            >,
          )
      }

      const nodesFilterClear = d3.select('#nodes-filter-clear')
      const nodesFilterEnter = d3.select('#nodes-filter-enter')
      const backButton = d3.select('#backbutton')
      const resetButton = d3.select('#resetbutton')
      const legendToggleButton = d3.select('#legendtogglebutton')
      const forceToggleButton = d3.select('#forcetogglebutton')

      const update = (source: GraphNode) => {
        if (!source) return

        if (!source.nodes || !source.nodes.length) return

        dragged = false

        const setShowNodes = (inputValue: string) => {
          const value: number[] = []
          if (hasError) setCurrentNode(currentNode)
          let sourceNode = currentNode
          if (['inputs', 'outputs'].includes(currentNode?.type as string)) {
            sourceNode = currentNode?.parent as GraphNode
          }
          if (!sourceNode) return
          let total: number = 1
          const nodes = sourceNode.nodes?.filter(
            (node) => node.type === (currentNode?.type || 'tasks'),
          )
          if (nodes?.length) total = nodes[0].total as number
          const toNumber = (value: string): number => {
            if (value.includes('%'))
              return Math.floor(
                (parseFloat(value.replace('%', '')) * total) / 100,
              )
            if (value.includes('.'))
              return Math.floor(parseFloat(value.replace('%', '')) * total)
            let num = parseInt(value)
            if (num < 0) num = total + num
            return num
          }
          for (const query of inputValue.split(',')) {
            try {
              const q = query.split(':')
              if (q.length === 2) {
                const [first, second] = q.map((qi, n) =>
                  qi ? toNumber(qi) : n === 0 ? 0 : total,
                )
                value.push(...range(first, second))
              } else {
                value.push(toNumber(q[0]))
              }
            } catch (error) {
              if (error) {
                hasError = true
                setCurrentNode(null)
                break
              }
            }
          }
          if (!value.length) return
          if (dquery['resolveIndices']) {
            dquery['resolveIndices'][currentNode?.type || 'tasks'] = [
              ...new Set(value),
            ]
          }
          source.nodes = source.nodes?.filter(
            (node) => node.id !== currentNode?.id,
          )
          // set children and links to recalculate node positions and links
          const d = source
          d.children = undefined
          d.links = undefined
          d.parent = source.parent
          resolveSection(d, query, fetchArchiveByEntryId).then((d) => {
            if (!d) return
            getNodes(d, dquery, fetchArchiveByEntryId)
              .then((nodes) => {
                d.nodes = nodes
                getLinks(d, query, fetchArchiveByEntryId)
                  .then((links) => {
                    d.links = links
                    update(d)
                    zoom(d)
                  })
                  .catch(asyncError)
              })
              .catch(asyncError)
              .catch(asyncError)
          })
        }

        nodesFilterClear.on('click', () => {
          const mid = (query.maxNodes || 6) / 2
          setShowNodes(`:${mid},${-mid}:`)
        })

        nodesFilterEnter.on('keydown', (event) => {
          const inputValue = event.target.value
          if (event.key === 'Enter' && inputValue) setShowNodes(inputValue)
        })

        backButton.on('click', () => {
          const parent = source.parent
          if (!parent) return

          setCurrentNode(parent)
          currentNode = parent
          previousNode = parent.parent || 'root'
          update(parent)
          zoom(parent)
        })

        resetButton.on('click', () => {
          if (!root) return

          const rootNode = root
          previousNode = 'root'
          rootNode.nodes = null
          rootNode.links = null
          rootNode.children = null
          dquery.resolveIndices = {}
          resolveSection(rootNode, query, fetchArchiveByEntryId).then((d) => {
            if (!d) return
            getNodes(d, dquery, fetchArchiveByEntryId)
              .then((nodes) => {
                d.nodes = nodes
                getLinks(d, query, fetchArchiveByEntryId)
                  .then((links) => {
                    d.links = links
                    setCurrentNode(d)
                    currentNode = d
                    update(d)
                    zoom(d)
                  })
                  .catch(asyncError)
              })
              .catch(asyncError)
              .catch(asyncError)
          })
          zoomTransform = d3.zoomIdentity.translate(xOffset, 0)
          svg.call(zoomBehaviors.transform, zoomTransform)
          if (enableForce) simulation.alphaTarget(0)
        })

        legendToggleButton.on('click', () => {
          const visibility =
            legend.attr('visibility') === 'visible' ? 'hidden' : 'visible'
          legend.attr('visibility', visibility)
          setShowLegend(visibility === 'visible')
        })

        forceToggleButton.on('click', () => {
          enableForce = !enableForce
          setEnableForce(enableForce)
          update(source)
          zoom(source)
          if (enableForce) {
            simulation.alphaTarget(0.7).restart()
          } else {
            simulation.alphaTarget(0)
          }
        })

        // set ids and size
        const maxLength = Math.max(
          ...source.nodes
            .filter((node) => node.type === 'tasks')
            .map((node) => node.nChildren || 1),
        )
        source.size = (source.nChildren || 0) / maxLength
        source.id = id
        id = id + 1
        source.nodes.forEach((node) => {
          node.size = ((node.nChildren || 1) / maxLength) ** 0.8
          // put a lower limit on size so node will not get too small
          node.size = Math.max(node.size, 0.1)
          node.id = id
          id = id + 1
        })

        setNodesPosition(source)

        nodes = [source, ...source.nodes]
        const links = source.links

        links?.forEach((link) => {
          link.id = `${link.source.id}-${link.target.id}`
        })

        addLinkMarkers(links as GraphLink[])

        if (enableForce) {
          const k = zoomF((source.r || 1) * 2)
          simulation
            .nodes(source.nodes.filter((node) => node.type === 'tasks'))
            .on('tick', () => zoomTo(view))
          ;(
            simulation.force('charge') as d3.ForceManyBody<GraphNode>
          )?.strength(-10 / k ** 2)
          ;(
            simulation.force('link') as d3.ForceLink<
              GraphNode,
              d3.SimulationLinkDatum<GraphNode>
            >
          )
            ?.strength(0.005 / k)
            .distance(source.r || 1)
            .links(
              source.links?.filter(
                (link) =>
                  link.source.type === 'tasks' && link.target.type === 'tasks',
              ) || [],
            )

          simulation.force('center', d3.forceCenter(source.x, source.y))

          simulation.force(
            'collide',
            d3.forceCollide((source.r || 1) / 3).strength(2),
          )
        }

        const handleMouseOverIcon = (d: GraphNode) => {
          d3.select(`#icon-${d.id}`)
            .style('stroke-opacity', 1)
            .style('stroke', color.outlineHigh)
          if (d.id === source.id) {
            if (!previousNode || previousNode === 'root') return
          }
        }

        const handleMouseOutIcon = (d: GraphNode) => {
          d3.select(`#icon-${d.id}`)
            .style('stroke-opacity', 0.5)
            .style('stroke', color.outline)
        }

        const handleClickIcon = (event: MouseEvent, d: GraphNode) => {
          if (dragged) d.children = null
          event.stopPropagation()
          setCurrentNode(d)
          if (dquery['resolveIndices']) {
            dquery['resolveIndices'][d.type || 'tasks'] = null
          }
          currentNode = d
          if (!d.nodes || !d.nodes.length) {
            return
          }
          if (d.id === source.id) {
            if (!previousNode || previousNode === 'root') return
            setCurrentNode(previousNode)
            currentNode = previousNode
            update(previousNode)
            zoom(previousNode)
            previousNode = previousNode.parent as GraphNode
            return
          }
          d.parent = source
          previousNode = d.parent
          resolveSection(d, query, fetchArchiveByEntryId).then((d) => {
            if (!d) return
            getNodes(d, query, fetchArchiveByEntryId)
              .then((nodes) => {
                d.nodes = nodes
                getLinks(d, query, fetchArchiveByEntryId)
                  .then((links) => {
                    d.links = links
                    update(d)
                    zoom(d)
                  })
                  .catch(asyncError)
              })
              .catch(asyncError)
              .catch(asyncError)
          })
        }

        node = gNode
          .selectAll<SVGGElement, GraphNode>('g')
          .attr('visibility', 'hidden')
          .attr('pointer-events', 'none')
          .exit()
          .remove()
          .data<GraphNode>(nodes, (d) => (d as GraphNode).id as string | number)
          .attr('cursor', (d) => (d.nodes ? null : 'pointer'))
          .join('g')
          .call(dragBehaviors)

        node
          .filter((d) => d.type === 'tasks' || d.id === source.id)
          .append('rect')
          .attr('class', 'icon')
          .attr('id', (d) => `icon-${d.id}`)
          .attr('stroke', color.outline)
          .attr('fill', (d) => nodeColor(d))
          .attr('fill-opacity', (d) => {
            if (d.type === 'link') return 0
            if (
              !d.nodes ||
              !d.nodes.filter((node) => node.type === 'tasks').length
            )
              return 1
            if (d.id === source.id) return 0.2
            return 1
          })
          .on('mouseenter', (event: MouseEvent, d: GraphNode) =>
            handleMouseOverIcon(d),
          )
          .on('mouseleave', (event: MouseEvent, d: GraphNode) =>
            handleMouseOutIcon(d),
          )
          .on('click', (event: MouseEvent, d: GraphNode) =>
            handleClickIcon(event, d),
          )

        node
          .filter(
            (d) =>
              d.type === 'inputs' ||
              d.type === 'outputs' ||
              d.type === 'inputs-outputs',
          )
          .append('circle')
          .attr('class', 'icon')
          .attr('id', (d) => `icon-${d.id}`)
          .attr('stroke', color.outline)
          .attr('fill', (d) => nodeColor(d))
          .on('mouseenter', (event: MouseEvent, d: GraphNode) =>
            handleMouseOverIcon(d),
          )
          .on('mouseleave', (event: MouseEvent, d: GraphNode) =>
            handleMouseOutIcon(d),
          )
          .on('click', (event: MouseEvent, d: GraphNode) =>
            handleClickIcon(event, d),
          )

        node
          .append('text')
          .attr('class', 'text')
          .attr('fill', color.text)
          .attr('font-weight', (d) => (d.id === source.id ? 'bold' : 'none'))
          .attr('id', (d) => `text-${d.id}`)
          .text((d) => trimName(d.name as string) as string)
          .style('font-size', (d) => (d.id === nodes[0].id ? 18 : 14))
          .on('click', (event: MouseEvent, d: GraphNode) => {
            event.stopPropagation()
            if (!d.path) return
            const base = `/projects/${d.uploadId}/entries/${d.entryId}`
            const path =
              isWorkflow(d) || isRoot(d)
                ? base
                : `${base}/archive${d.path.startsWith('/') ? '' : '/'}${d.path}`
            navigate({to: path})
          })
          .on('mouseenter', (event: MouseEvent, d: GraphNode) => {
            if (!d.type || !d.parent) return
            if (!d.sectionType) return
            d3.select(`#text-${d.id}`)
              .style('font-weight', 'bold')
              .text(d.name as string)
          })
          .on('mouseleave', (event: MouseEvent, d: GraphNode) => {
            d3.select(`#text-${d.id}`)
              .style('font-weight', null)
              .text((d) => trimName((d as GraphNode).name as string) as string)
          })

        lineB = gLink
          .selectAll<SVGPathElement, GraphLink>('path.lineB')
          .attr('visibility', 'hidden')
          .attr('pointer-events', 'none')
          .exit()
          .remove()
          .data(links as GraphLink[])
          .enter()
          .append('path')
          .attr('id', (d) => `link-${d.id}`)
          .attr('marker-end', (d) => `url(#${d.id})`)
          .attr('class', 'lineB')
          .attr('visibility', 'visible')
          .style('stroke-dasharray', (d) => (d.dashed ? '3, 3' : null))

        line = gLink
          .selectAll<SVGPathElement, GraphLink>('path.line')
          .attr('visibility', 'hidden')
          .attr('pointer-events', 'none')
          .exit()
          .remove()
          .data(links as GraphLink[])
          .enter()
          .append('path')
          .attr('class', 'line')
          .attr('pointer-events', 'all')
          .attr('visibility', 'visible')
          .attr('stroke-width', 8)
          .attr('stroke-opacity', 0)
          .on('click', (event: MouseEvent, d: GraphLink) => {
            if (d.dashed) return
            event.stopPropagation()
            const parent = d.source.parent || d.target.parent
            if (!parent) return
            // use the parent node to containt source and target nodes
            const linkNode = parent
            const sourceNode = d.source
            const targetNode = d.target
            if (sourceNode.type !== 'tasks' || targetNode.type !== 'tasks')
              return

            const store = (node: GraphNode, recursive?: boolean) => {
              if (typeof node !== 'object') return
              node._name = node.name as string
              node._type = node.type
              node.children = null
              if (node.links) {
                node._links = [...node.links]
                node.links = null
              }
              if (node.nodes) {
                node._nodes = [...node.nodes]
                if (recursive) {
                  node.nodes.forEach((n) => {
                    store(n)
                  })
                }
              }
            }

            const restore = (node: GraphNode) => {
              if (typeof node !== 'object' || !node._nodes) return
              node.nodes = node._nodes
              node.links = node._links
              node.children = null
              node.name = node._name || node.name
              node.type = node._type || node.type
            }

            // store the original nodes info
            store(linkNode)
            store(sourceNode)
            store(targetNode)

            // include into sourceNode the tagetNode inputs
            const inputs = [
              ...(targetNode.nodes?.filter(
                (node) => node.type === 'inputs',
              ) as GraphNode[]),
            ]
            const url: Record<string, string> = {}
            sourceNode.nodes?.forEach((node) => {
              url[node.url as string] = node.name as string
            })
            inputs.forEach((input) => {
              if (Object.keys(url).includes(input.url as string)) {
                sourceNode.nodes?.push(input)
                input._name = input.name as string
                const sourceName = url[input.url as string]
                if (sourceName !== input.name)
                  input.name = `${input.name}/${url[input.url as string]}`
                input._type = input.type
                input.type = 'inputs-outputs'
              }
            })

            linkNode.type = 'link'
            // parent nodes should contain the source, target
            linkNode.nodes = [sourceNode, targetNode]
            // and the targetNode inputs
            linkNode.nodes.push(...inputs)

            // and the sourceNode outputs
            const urlList = inputs.map((node) => node.url)
            const outputs = sourceNode.nodes?.filter(
              (node) => node.type === 'outputs' && !urlList.includes(node.url),
            )
            linkNode.nodes.push(...(outputs as GraphNode[]))

            // and the tagetNode outputs
            linkNode.nodes.push(
              ...(targetNode.nodes?.filter(
                (node) => node.type === 'outputs',
              ) as GraphNode[]),
            )

            // generate links for this configuration
            getLinks(linkNode, query, fetchArchiveByEntryId).then((links) => {
              for (const [index, link] of (links || []).entries()!) {
                if (link.target.url === sourceNode.url) {
                  // flip source and target since node is output of sourceNode
                  if (links) {
                    links[index] = {
                      source: link.target,
                      target: link.source,
                      id: link.id,
                      label: null,
                    }
                  }
                } else if (
                  link.target.url === linkNode.url ||
                  link.source.url === linkNode.url
                ) {
                  // remove link to and from rootNode
                  if (links) {
                    links[index] = null as unknown as GraphLink
                  }
                } else if (
                  link.source.url === sourceNode.url &&
                  link.target.url === targetNode.url
                ) {
                  // remove link from sourceNode to targetNode, unnecessary
                  if (links) {
                    links[index] = null as unknown as GraphLink
                  }
                }
              }
              linkNode.links = links?.filter((link) => link)
              linkNode.name = null
              // linkNode.type = 'link'
              update(linkNode)
              zoom(linkNode)
              previousNode = linkNode
              // reset original nodes info
              inputs.forEach((input) => {
                input.type = 'inputs'
                input.name = input._name || input.name
                input.children = null
              })
              linkNode.type = linkNode._type
              restore(linkNode)
              restore(sourceNode)
              restore(targetNode)
              setNodesPosition(linkNode)
            })
          })
          .on('mouseenter', (event: MouseEvent, d: GraphLink) => {
            d3.select(`#link-${d.id}`)
              .style('stroke-opacity', 1.0)
              .style('stroke', color.linkHigh)
            svg
              .select(`.marker-${d.id}`)
              .attr('fill-opacity', 1.0)
              .style('stroke', color.linkHigh)
              .style('fill', color.linkHigh)
            d3.select(`#icon-${d.source.id}`)
              .style('stroke', color.linkHigh)
              .style('stroke-opacity', 1.0)
            d3.select(`#icon-${d.target.id}`)
              .style('stroke', color.linkHigh)
              .style('stroke-opacity', 1.0)
          })
          .on('mouseleave', (event: MouseEvent, d: GraphLink) => {
            d3.select(`#link-${d.id}`)
              .style('stroke-opacity', 0.5)
              .style('stroke', color.link)
            svg
              .select(`.marker-${d.id}`)
              .attr('fill-opacity', 0.5)
              .style('stroke', color.link)
              .style('fill', color.link)
            d3.select(`#icon-${d.source.id}`)
              .style('stroke', color.outline)
              .style('stroke-opacity', 0.5)
            d3.select(`#icon-${d.target.id}`)
              .style('stroke', color.outline)
              .style('stroke-opacity', 0.5)
          })
      }

      resolveSection(source, query, fetchArchiveByEntryId).then((source) => {
        if (!source) return
        getNodes(source, query, fetchArchiveByEntryId)
          .then((nodes) => {
            source.nodes = nodes
            source.x = 0
            source.y = 0
            source.r = width / 2
            getLinks(source, query, fetchArchiveByEntryId)
              .then((links) => {
                source.links = links
                focus = source
                root = source
                setCurrentNode(source)
                currentNode = source
                update(source)
                zoomTo([source.x || 0, source.y || 0, (source.r || 1) * 2])
              })
              .catch(asyncError)
          })
          .catch(asyncError)
      })

      return () => {
        zoomBehaviors.on('zoom', null)
        simulation.on('tick', null).stop()
        dragBehaviors.on('drag', null).on('start', null).on('end', null)
        node?.on('click', null).on('mouseenter', null).on('mouseleave', null)
        line?.on('click', null).on('mouseenter', null).on('mouseleave', null)
        lineB?.on('mouseenter', null).on('mouseleave', null)
        svg.on('.zoom', null)
        svg
          .selectAll('*')
          .on('.drag', null)
          .on('click', null)
          .on('mouseenter', null)
          .on('mouseleave', null)
        nodesFilterClear.on('click', null)
        nodesFilterEnter.on('keydown', null)
        backButton.on('click', null)
        resetButton.on('click', null)
        legendToggleButton.on('click', null)
        forceToggleButton.on('click', null)
      }
    }, [
      navigate,
      setCurrentNode,
      setShowLegend,
      setEnableForce,
      query,
      source,
      svgRef,
      finalLayout,
      asyncError,
      fetchArchiveByEntryId,
    ])

    return (
      <Box
        ref={ref as React.RefObject<HTMLDivElement>}
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          margin: 'auto',
        }}
        id='container'
      >
        <Box
          component='svg'
          ref={svgRef}
          sx={{
            width: '100%',
            height: '100%',
            position: 'relative',
            '& .link': {
              fill: 'none',
              strokeOpacity: 0.5,
              fillOpacity: 0.5,
              strokeWidth: 2.0,
            },
            '& .text': {
              fontFamily: 'inherit',
              fontSize: 15,
              fill: '#6E7A8A',
              dy: '0.35em',
              textAnchor: 'middle',
            },
            '& .icon': {
              strokeWidth: 1,
              strokeOpacity: 0.5,
            },
            alignContent: 'center',
            textAlign: 'center',
          }}
          id='svg'
        />
      </Box>
    )
  },
)

Graph.displayName = 'Graph'

export const WorkflowView: React.FC<WorkflowProps> = React.memo(({archive}) => {
  const api = useApi()
  const queryClient = useQueryClient()
  const [showLegend, setShowLegend] = useState<boolean>(false)
  const [enableForce, setEnableForce] = useState<boolean>(false)
  const [currentNode, setCurrentNode] = useState<GraphNode | null>({
    type: 'tasks',
  })

  const [inputValue, setInputValue] = useState<string>('')

  const query: QueryParams = useMemo(
    () => ({
      sectionKeys: ['inputs', 'tasks', 'outputs'],
      maxNodes: 6,
    }),
    [],
  )

  const {index} = useEntry()

  const graph = useMemo(() => {
    const entryId =
      typeof index?.entry_id === 'string' ? index.entry_id : undefined
    const uploadId =
      typeof index?.upload_id === 'string' ? index.upload_id : undefined
    const source: GraphNode = {
      path: `#/workflow2`,
      archive: archive,
      entryId,
      uploadId,
    }
    const fetchArchiveByEntryId = async (targetEntryId: string) => {
      if (targetEntryId === entryId) return archive as MSectionResponse

      return queryClient.fetchQuery(getWorkflowOptions(api, targetEntryId))
    }

    return (
      <Box sx={{width: '100%', height: '100%', display: 'flex'}}>
        <Graph
          source={source}
          query={query}
          setCurrentNode={setCurrentNode}
          setShowLegend={setShowLegend}
          setEnableForce={setEnableForce}
          fetchArchiveByEntryId={fetchArchiveByEntryId}
        />
      </Box>
    )
  }, [archive, query, api, index?.entry_id, queryClient])

  let nodeType = 'tasks'
  let nodesCount: number | undefined = 0
  if (currentNode) {
    nodeType = currentNode.type || 'tasks'
    let sourceNode = currentNode
    if (['inputs', 'outputs'].includes(nodeType))
      sourceNode = currentNode.parent || currentNode
    const nodes = sourceNode.nodes
      ? sourceNode.nodes.filter((node) => node.type === nodeType)
      : []
    if (nodes.length) nodesCount = nodes[0].total
  }

  const label = `${nodesCount ? 'Filter' : 'No'} ${nodeType} to show`

  return (
    graph && (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
        }}
      >
        <Stack direction='row' gap={1} sx={{alignItems: 'center'}}>
          <FormControl sx={{width: '90%'}} variant='outlined'>
            <TextField
              size='small'
              id='nodes-filter-enter'
              placeholder={'Enter indices: (e.g. 5, 4:-1, :50%)'}
              disabled={!nodesCount || !currentNode}
              label={currentNode ? label : 'Invalid input'}
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton
                        id='nodes-filter-clear'
                        onClick={() => setInputValue('')}
                        size='small'
                        edge='end'
                      >
                        <ClearIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            ></TextField>
          </FormControl>
          <IconButton id='forcetogglebutton' size='small'>
            <Tooltip
              title={`${enableForce ? 'Disable' : 'Enable'} force simulation`}
            >
              {enableForce ? <StopIcon /> : <PlayArrowIcon />}
            </Tooltip>
          </IconButton>
          <IconButton id='legendtogglebutton' size='small'>
            <Tooltip title={showLegend ? 'Hide legend' : 'Show legend'}>
              {showLegend ? <LabelOffIcon /> : <LabelIcon />}
            </Tooltip>
          </IconButton>
          <IconButton id='backbutton' size='small'>
            <Tooltip title='Back'>
              <UndoIcon fontSize='inherit' />
            </Tooltip>
          </IconButton>
          <IconButton id='resetbutton' size='small'>
            <Tooltip title='Reset'>
              <ReplayIcon fontSize='inherit' />
            </Tooltip>
          </IconButton>
          <IconButton
            id='downloadbutton'
            size='small'
            onClick={() => {
              downloadSVG('svg', 'workflow.svg')
            }}
          >
            <Tooltip title='Download SVG'>
              <DownloadIcon fontSize='inherit' />
            </Tooltip>
          </IconButton>
        </Stack>
        <Box sx={{minHeight: 0}}>{graph}</Box>
      </Box>
    )
  )
})

WorkflowView.displayName = 'WorkflowView'

export type Workflow = AbstractItem & {
  type: 'workflow'
}

export default function WorkflowViewer() {
  const {value: archive, loading} = useArchiveProperty<Archive>('')

  if (loading) return null

  return <WorkflowView archive={archive} />
}
