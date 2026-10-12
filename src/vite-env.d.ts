/// <reference types="vite/client" />

/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'three' {
  export type Vector2 = any
  export type Vector3 = any
  export type Matrix3 = any
  export type Matrix4 = any
  export type Quaternion = any
  export type Euler = any
  export type Object3D = any
  export type Group = any
  export type Line = any
  export type Mesh = any
  export type Material = any
  export type LineBasicMaterial = any
  export type LineDashedMaterial = any
  export type MeshBasicMaterial = any
  export type MeshPhongMaterial = any
  export type SpriteMaterial = any
  export type Sprite = any
  export type Texture = any
  export type BufferGeometry = any
  export type BufferAttribute = any
  export type Float32BufferAttribute = any
  export type CylinderGeometry = any
  export type EllipseCurve = any
  export type ArrowHelper = any
  export type Scene = any
  export type DirectionalLight = any
  export type AmbientLight = any
  export type Triangle = any
  export type WebGLRenderer = any
  export type OrthographicCamera = any

  export const Vector2: any
  export const Vector3: any
  export const Matrix3: any
  export const Matrix4: any
  export const Quaternion: any
  export const Euler: any
  export const Object3D: any
  export const Group: any
  export const Line: any
  export const Mesh: any
  export const LineBasicMaterial: any
  export const LineDashedMaterial: any
  export const MeshBasicMaterial: any
  export const MeshPhongMaterial: any
  export const SpriteMaterial: any
  export const Sprite: any
  export const Texture: any
  export const BufferGeometry: any
  export const Float32BufferAttribute: any
  export const CylinderGeometry: any
  export const EllipseCurve: any
  export const ArrowHelper: any
  export const Scene: any
  export const DirectionalLight: any
  export const AmbientLight: any
  export const Triangle: any
  export const WebGLRenderer: any
  export const OrthographicCamera: any
  export const BackSide: any
  export const FrontSide: any
  export const DoubleSide: any
  export const PCFSoftShadowMap: any
  export const SRGBColorSpace: any
}

declare module 'three.meshline'
declare module 'voronoi-diagram'

declare module 'chroma-js' {
  export const hsl: any
  const _default: any
  export default _default
}

declare module 'react-grid-layout' {
  import type {ComponentType, ReactElement, ReactNode} from 'react'

  export interface Layout {
    i: string
    x: number
    y: number
    w: number
    h: number
    minW?: number
    minH?: number
    maxW?: number
    maxH?: number
    static?: boolean
  }
  export type Layouts = Record<string, Layout[]>

  export interface ResponsiveProps {
    className?: string
    layouts?: Layouts
    breakpoints?: Record<string, number>
    cols?: Record<string, number>
    width: number
    rowHeight?: number
    margin?: [number, number]
    compactType?: 'vertical' | 'horizontal' | null
    draggableHandle?: string
    autoSize?: boolean
    isDraggable?: boolean
    isResizable?: boolean
    isBounded?: boolean
    resizeHandle?: ReactElement
    onLayoutChange?: (layout: Layout[], layouts: Layouts) => void
    children?: ReactNode
  }
  export const Responsive: ComponentType<ResponsiveProps>
}
