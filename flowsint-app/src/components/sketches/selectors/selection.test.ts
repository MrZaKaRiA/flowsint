import { describe, expect, it } from 'vitest'
import { type GraphNode } from '@/types'
import { edgeAt, isClick, mergeById, nodeAt } from './selection'

const node = (id: string, x: number, y: number) => ({ id, x, y }) as unknown as GraphNode
const toScreen = (n: GraphNode) => ({ x: n.x, y: n.y })
const nodes = [node('a', 0, 0), node('b', 30, 0)]

describe('selection', () => {
  it('picks the closest node within reach of the pointer', () => {
    expect(nodeAt([18, 0], nodes, toScreen)?.id).toBe('b')
    expect(nodeAt([200, 200], nodes, toScreen)).toBeNull()
  })

  it('picks an edge along its segment, not beyond its ends', () => {
    const edges = [{ id: 'ab', source: 'a', target: 'b', label: '' }]
    expect(edgeAt([15, 3], edges, nodes, toScreen)?.id).toBe('ab')
    expect(edgeAt([60, 0], edges, nodes, toScreen)).toBeNull()
  })

  it('tells a click from a drag', () => {
    expect(isClick([10, 10], [12, 11])).toBe(true)
    expect(isClick([10, 10], [20, 10])).toBe(false)
  })

  it('adds a drag to the kept selection without duplicates', () => {
    expect(mergeById([nodes[0]], nodes).map((n) => n.id)).toEqual(['a', 'b'])
  })
})
