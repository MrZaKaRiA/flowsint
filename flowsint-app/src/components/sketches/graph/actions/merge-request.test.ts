import { expect, it } from 'vitest'
import { mergeErrorMessage, mergePriority, mergeRequest } from './merge-request'

it('keeps the priority label and type without serializing circular graph links', () => {
  const node = {
    id: 'b',
    nodeLabel: 'Example',
    nodeType: 'Organization',
    neighbors: new Array<unknown>()
  }
  node.neighbors.push(node)
  const payload = mergeRequest([{ id: 'a' }, node], node)
  expect(JSON.parse(JSON.stringify(payload))).toEqual({
    oldNodes: ['a', 'b'],
    newNode: { id: 'b', data: { label: 'Example', type: 'Organization' } }
  })
})

it('explains known failures without exposing database details', () => {
  expect(mergeErrorMessage(new Error('Forbidden'))).toContain('permission')
  expect(mergeErrorMessage(new Error('Sketch not found'))).toContain('Sketch not found')
  expect(mergeErrorMessage(new Error('internal database detail'))).not.toContain('internal')
})

it('keeps priority across reordering and drops missing selections', () => {
  const a = { id: 'a' }
  const b = { id: 'b' }
  const c = { id: 'c' }
  expect(mergePriority([a, b, c], c.id)).toBe(c)
  expect(mergePriority([b, c, a], c.id)).toBe(c)
  expect(mergePriority([a, b], c.id)).toBe(a)
  expect(mergePriority([], c.id)).toBeUndefined()
})
