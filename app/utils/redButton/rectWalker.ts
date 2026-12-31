// Walks a rectangle clockwise and turns it into a rough outline: one sample every few
// pixels, each pushed along the edge's outward normal by a displacement function.
// Corners and edge features (thorns, chips) are spliced in by the caller.
//
// Coordinates are button pixels (y down). Clockwise in y-down space keeps the shape's
// inside on the right of the walking direction, so the outward normal is (dir.y, -dir.x).
import type { Displace, Edge, EdgeCorner, EdgeFeature, EdgePathCommand, LineCommand, PathCommand, Point, Rect } from './redButtonTypes'

export const buildEdges = ({ x, y, width, height }: Rect): Edge[] => {
  const corners: Point[] = [
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height]
  ]
  let perimeterOffset = 0
  return corners.map((start, index) => {
    const end = corners[(index + 1) % 4]!
    const length = Math.hypot(end[0] - start[0], end[1] - start[1])
    const dir: Point = [(end[0] - start[0]) / length, (end[1] - start[1]) / length]
    const edge: Edge = { index, start, dir, normal: [dir[1], -dir[0]], length, perimeterOffset }
    perimeterOffset += length
    return edge
  })
}

export const getPerimeter = (edges: Edge[]) => edges.reduce((sum, edge) => sum + edge.length, 0)

// Point at distance u along the edge, pushed `offset` px outwards.
export const getEdgePoint = (edge: Edge, u: number, offset = 0): Point => [
  edge.start[0] + edge.dir[0] * u + edge.normal[0] * offset,
  edge.start[1] + edge.dir[1] * u + edge.normal[1] * offset
]

// Same point, displaced by the outline's own displacement function.
export const getRoughEdgePoint = (edge: Edge, u: number, displace: Displace, extraOffset = 0) =>
  getEdgePoint(edge, u, displace(edge.perimeterOffset + u) + extraOffset)

const lineTo = (point: Point): LineCommand => ({ type: 'L', point })

interface EdgeTrace {
  from: number
  to: number
  features: EdgeFeature[]
  displace: Displace
  nextStep: () => number
}

const traceEdge = (edge: Edge, { from, to, features, displace, nextStep }: EdgeTrace) => {
  const commands: PathCommand[] = []
  let u = from
  const sampleUntil = (limit: number) => {
    while (u < limit) {
      commands.push(lineTo(getRoughEdgePoint(edge, u, displace)))
      u += nextStep()
    }
  }
  for (const feature of features) {
    sampleUntil(feature.start)
    commands.push(...feature.commands)
    u = feature.end + nextStep() * 0.5
  }
  sampleUntil(to)
  return commands
}

// corners(edge) -> { span, commands } | null. A corner replaces the last `span` px of
// the edge before it and the first `span` px of this edge.
// features(edge) -> sorted [{ start, end, commands }] in edge distance.
interface OutlineTrace {
  edges: Edge[]
  displace: Displace
  nextStep: () => number
  corners?: (edge: Edge) => EdgeCorner | null
  features?: (edge: Edge) => EdgeFeature[]
}

export const traceOutline = ({
  edges,
  displace,
  nextStep,
  corners = () => null,
  features = () => []
}: OutlineTrace): EdgePathCommand[] => {
  const cornerList = edges.map((edge) => corners(edge))
  const commands = edges.flatMap((edge, index) => {
    const startCorner = cornerList[index]
    const endCorner = cornerList[(index + 1) % 4]
    // Tagged with their edge (a corner belongs to the edge it starts), so a stroke can
    // follow just part of the outline.
    return [
      ...(startCorner ? startCorner.commands : []),
      ...traceEdge(edge, {
        from: startCorner ? startCorner.span : 0,
        to: edge.length - (endCorner ? endCorner.span : 0),
        features: features(edge),
        displace,
        nextStep
      })
    ].map((command) => ({ ...command, edgeIndex: index }))
  })
  return commands
}

// Points of the outline that lie on the given edges (0 top, 1 right, 2 bottom, 3 left).
export const getEdgePoints = (commands: EdgePathCommand[], edgeIndexes: number[]) =>
  commands
    .filter((command) => edgeIndexes.includes(command.edgeIndex))
    .map((command) => command.point)

const formatNumber = (value: number) => Math.round(value * 100) / 100

const formatPoint = ([x, y]: Point, dx: number, dy: number) => `${formatNumber(x + dx)} ${formatNumber(y + dy)}`

// Closed SVG subpath. dx/dy shift it, for the CSS clip-path whose box starts at -overflow.
export const serializeCommands = (commands: PathCommand[], dx = 0, dy = 0) =>
  commands
    .map((command, index) => {
      if (command.type === 'Q') {
        return `Q${formatPoint(command.control, dx, dy)} ${formatPoint(command.point, dx, dy)}`
      }
      return `${index === 0 ? 'M' : 'L'}${formatPoint(command.point, dx, dy)}`
    })
    .join('') + 'Z'

export const serializePolyline = (points: Point[]) =>
  points.map((point, index) => `${index === 0 ? 'M' : 'L'}${formatPoint(point, 0, 0)}`).join('')
