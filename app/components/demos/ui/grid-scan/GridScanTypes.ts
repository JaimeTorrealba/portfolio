// Adapted from Vue Bits' GridScan (https://vue-bits.dev/backgrounds/grid-scan),
// MIT + Commons Clause, © David Haz. The webcam face tracking and gyro tilt are left out.
import type { CSSProperties } from 'vue'

export type GridScanLineStyle = 'solid' | 'dashed' | 'dotted'
export type GridScanDirection = 'forward' | 'backward' | 'pingpong'
export type GridScanClickEffect = 'ping' | 'scan' | 'none'

export interface GridScanProps {
  linesColor?: string
  scanColor?: string
  cells?: number
  lineThickness?: number
  lineStyle?: GridScanLineStyle
  depth?: number
  depthFade?: number
  parallax?: number
  points?: boolean
  reflection?: number
  shading?: number
  scanDirection?: GridScanDirection
  scanDuration?: number
  scanDelay?: number
  scanWidth?: number
  trail?: number
  glow?: number
  autoScan?: boolean
  interactive?: boolean
  clickEffect?: GridScanClickEffect
  intro?: boolean
  lightMode?: boolean
  dpr?: number
  className?: string
  style?: CSSProperties
}

export interface GridScanSettings {
  linesColor: string
  scanColor: string
  cells: number
  thickness: number
  style: number
  depth: number
  depthFade: number
  parallax: number
  points: boolean
  reflection: number
  shading: number
  direction: GridScanDirection
  duration: number
  delay: number
  scanWidth: number
  trail: number
  glow: number
  autoScan: boolean
  interactive: boolean
  clickEffect: GridScanClickEffect
  intro: boolean
  lightMode: boolean
  // store.reducedMotion, live: the OS setting or the settings menu's Pause option. Stops the
  // intro, the sweeps, the idle drift and the pointer effects.
  reducedMotion: boolean
  dpr?: number
}

export interface GlProgram {
  program: WebGLProgram
  uniforms: Record<string, WebGLUniformLocation | null>
}

export interface RenderTarget {
  texture: WebGLTexture | null
  width: number
  height: number
}

export interface ScanPing {
  x: number
  y: number
  z: number
  age: number
}
