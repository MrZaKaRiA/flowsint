export function propertyKeyError(key: string, existing: string[]): string | null {
  if (!key) return 'Property name is required'
  // Dots are the nesting separator in the graph database
  if (key.includes('.')) return 'Property name cannot contain a dot'
  if (key === 'nodeLabel' || existing.includes(key)) return `"${key}" already exists`
  return null
}

// The API merges updates, so a property is only deleted when every stored leaf is sent as null
export function removalPatch(value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, removalPatch(v)]))
}

// Mirrors RESERVED_EDGE_KEYS in flowsint-core
export const RESERVED_EDGE_KEYS = [
  'sketch_id',
  'created_at',
  'deleted_at',
  'label',
  'rel_label',
  'from_type',
  'from_label',
  'to_type',
  'to_label',
  'from_element_id',
  'to_element_id'
]
