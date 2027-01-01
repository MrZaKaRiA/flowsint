import { type GraphNode } from '@/types'

type Point = [number, number]

const NODE_HIT_RADIUS_PX = 20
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
