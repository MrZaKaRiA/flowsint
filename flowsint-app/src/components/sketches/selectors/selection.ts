import { type GraphEdge, type GraphNode } from '@/types'

type Point = [number, number]

const NODE_HIT_RADIUS_PX = 20
const EDGE_HIT_DISTANCE_PX = 6
const CLICK_SLOP_PX = 4

export const isClick = (start: Point, end: Point) =>
  Math.hypot(end[0] - start[0], end[1] - start[1]) < CLICK_SLOP_PX

export function nodeAt(
  [x, y]: Point,
  nodes: GraphNode[],
  toScreen: (node: GraphNode) => { x: number; y: number }
): GraphNode | null {
  let closest: GraphNode | null = null
  let closestDistance = NODE_HIT_RADIUS_PX
  for (const node of nodes) {
    const position = toScreen(node)
    const distance = Math.hypot(position.x - x, position.y - y)
    if (distance < closestDistance) {
      closest = node
      closestDistance = distance
    }
  }
  return closest
}

export function mergeById(base: GraphNode[], added: GraphNode[]): GraphNode[] {
  const ids = new Set(base.map((node) => node.id))
  return [...base, ...added.filter((node) => !ids.has(node.id))]
}

// ponytail: tests the straight segment, curved parallel links need ctrl+click
export function edgeAt(
  [x, y]: Point,
  edges: GraphEdge[],
  nodes: GraphNode[],
  toScreen: (node: GraphNode) => { x: number; y: number }
): GraphEdge | null {
  const positions = new Map(nodes.map((node) => [node.id, toScreen(node)]))
  let closest: GraphEdge | null = null
  let closestDistance = EDGE_HIT_DISTANCE_PX
  for (const edge of edges) {
    const from = positions.get(edge.source)
    const to = positions.get(edge.target)
    if (!from || !to) continue
    const dx = to.x - from.x
    const dy = to.y - from.y
    const along = ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy || 1)
    const t = Math.max(0, Math.min(1, along))
    const distance = Math.hypot(from.x + t * dx - x, from.y + t * dy - y)
    if (distance < closestDistance) {
      closest = edge
      closestDistance = distance
    }
  }
  return closest
}
