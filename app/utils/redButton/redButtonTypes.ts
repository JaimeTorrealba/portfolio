// Shared shapes for the red button's geometry and markup builders.

// [x, y] in button pixels (y down).
export type Point = [number, number]

// Seeded float stream in [0, 1), see random.ts.
export type RandomStream = () => number

// Outward push in px at perimeter distance s.
export type Displace = (s: number) => number

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Size {
  width: number
  height: number
}

export interface Edge {
  index: number
  start: Point
  dir: Point
  normal: Point
  length: number
  perimeterOffset: number
}

export interface LineCommand {
  type: 'L'
  point: Point
}

export interface CurveCommand {
  type: 'Q'
  control: Point
  point: Point
}

export type PathCommand = LineCommand | CurveCommand

// A command tagged with the edge it belongs to (0 top, 1 right, 2 bottom, 3 left).
export type EdgePathCommand = PathCommand & { edgeIndex: number }

// Replaces the last `span` px of the previous edge and the first `span` px of this one.
export interface EdgeCorner {
  span: number
  commands: PathCommand[]
}

// Spliced into an edge between `start` and `end` (distances along the edge).
export interface EdgeFeature {
  start: number
  end: number
  commands: PathCommand[]
}

export interface Notch extends EdgeFeature {
  points: Point[]
}
