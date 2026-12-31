import { describe, expect, it } from 'vitest'
import { propertyKeyError, removalPatch } from './node-properties'

describe('propertyKeyError', () => {
  it('accepts a new name', () => {
    expect(propertyKeyError('vat number', ['name'])).toBeNull()
  })

  it.each(['', 'a.b', 'name', 'nodeLabel'])('rejects %j', (key) => {
    expect(propertyKeyError(key, ['name'])).not.toBeNull()
  })
})

describe('removalPatch', () => {
  it('nulls a plain value or a list', () => {
    expect(removalPatch('x')).toBeNull()
    expect(removalPatch(['x'])).toBeNull()
  })

  it('nulls every leaf of a nested object', () => {
    expect(removalPatch({ city: 'Paris', geo: { lat: 1 } })).toEqual({
      city: null,
      geo: { lat: null }
    })
  })
})
