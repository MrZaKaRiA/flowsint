import { memo, useCallback, useRef, ChangeEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Trash2, ArrowRight, MousePointer, Link2 } from 'lucide-react'
import { useGraphStore } from '@/stores/graph-store'
import { useParams } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useIcon } from '@/hooks/use-icon'
import { useConfirm } from '@/components/use-confirm-dialog'
import { usePermissions } from '@/hooks/use-can'
import { sketchService } from '@/api/sketch-service'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { propertyKeyError, RESERVED_EDGE_KEYS } from '@/lib/node-properties'
import { AddProperty, CollapsibleSection, PropertyInput, PropertyRow } from './property-rows'
import { Input } from '@/components/ui/input'

const EdgeDetailsPanel = memo(() => {
  const { canEdit } = usePermissions()
  const { id: sketchId } = useParams({ strict: false })
  const nodes = useGraphStore((s) => s.nodes)
  const setCurrentNodeId = useGraphStore((s) => s.setCurrentNodeId)
  const setCurrentEdgeId = useGraphStore((s) => s.setCurrentEdgeId)
  const removeEdges = useGraphStore((s) => s.removeEdges)
  const updateEdge = useGraphStore((s) => s.updateEdge)
  const { confirm } = useConfirm()
  const labelRef = useRef<HTMLInputElement>(null)
  const edge = useGraphStore((s) => s.getCurrentEdge())

  // Find source and target nodes
  const sourceNode = edge ? nodes.find((n) => n.id === edge.source) : null
  const targetNode = edge ? nodes.find((n) => n.id === edge.target) : null

  const SourceIcon = useIcon(sourceNode?.nodeType ?? 'default', {
    nodeColor: sourceNode?.nodeColor,
    nodeIcon: sourceNode?.nodeIcon,
    nodeImage: sourceNode?.nodeImage
  })
  const TargetIcon = useIcon(targetNode?.nodeType ?? 'default', {
    nodeColor: targetNode?.nodeColor,
    nodeIcon: targetNode?.nodeIcon,
    nodeImage: targetNode?.nodeImage
  })

  const handleInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation()
  }, [])

  // `changes` holds only what moved: a null value deletes the property
  const saveProperties = async (changes: Record<string, string | null>) => {
    if (!edge || !sketchId) return
    const previous = edge.properties ?? {}
    const properties = { ...previous }
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) delete properties[key]
      else properties[key] = value
    }
    updateEdge(edge.id, { properties })
    try {
      await sketchService.updateEdge(
        sketchId,
        JSON.stringify({ relationshipId: edge.id, data: changes })
      )
    } catch {
      updateEdge(edge.id, { properties: previous })
      toast.error('Failed to update relationship.')
    }
  }

  const isValidName = (name: string) => {
    const taken = [...Object.keys(edge?.properties ?? {}), ...RESERVED_EDGE_KEYS]
    const error = propertyKeyError(name, taken)
    if (error) toast.error(error)
    return !error
  }

  const addProperty = (name: string, value: string) => {
    if (!isValidName(name)) return false
    saveProperties({ [name]: value })
    return true
  }

  const setProperty = (key: string, value: string) => {
    if (value !== String(edge?.properties?.[key])) saveProperties({ [key]: value })
  }

  const removeProperty = (key: string) => saveProperties({ [key]: null })

  const renameProperty = (key: string, name: string) => {
    if (name === key) return true
    if (!isValidName(name)) return false
    saveProperties({ [name]: String(edge?.properties?.[key]), [key]: null })
    return true
  }

  const handleBlur = useCallback(async () => {
    if (!edge || !labelRef.current?.value || !sketchId) return
    const newLabel = labelRef.current.value.trim()
    if (newLabel !== edge.label) {
      const previousLabel = edge.label

      // Optimistic update
      updateEdge(edge.id, { label: newLabel })

      // Call API
      try {
        const result = (await sketchService.updateEdge(
          sketchId,
          JSON.stringify({
            relationshipId: edge.id,
            data: { label: newLabel }
          })
        )) as { relationship: { id: string } }
        // The database recreates the relationship, under a new id
        updateEdge(edge.id, { id: result.relationship.id })
        setCurrentEdgeId(result.relationship.id)
        toast.success('Relationship updated successfully.')
      } catch {
        // Rollback on error
        updateEdge(edge.id, { label: previousLabel })
        toast.error('Failed to update relationship.')
      }
    }
  }, [edge, updateEdge, sketchId, setCurrentEdgeId])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      labelRef.current?.blur()
    }
  }, [])

  const handleDelete = useCallback(async () => {
    if (!edge || !sketchId) return

    if (
      !(await confirm({
        title: 'You are about to delete this relationship?',
        message: 'The action is irreversible.'
      }))
    ) {
      return
    }

    // Close panel
    setCurrentEdgeId(null)

    // Optimistic delete + API call with toast
    toast.promise(
      (async () => {
        removeEdges([edge.id])
        return sketchService.deleteEdges(
          sketchId as string,
          JSON.stringify({ relationshipIds: [edge.id] })
        )
      })(),
      {
        loading: 'Deleting relationship...',
        success: 'Relationship deleted successfully.',
        error: 'Failed to delete relationship.'
      }
    )
  }, [edge, sketchId, confirm, removeEdges, setCurrentEdgeId])

  const handleJumpToSource = useCallback(() => {
    if (sourceNode) {
      setCurrentNodeId(sourceNode.id)
    }
  }, [sourceNode, setCurrentNodeId])

  const handleJumpToTarget = useCallback(() => {
    if (targetNode) {
      setCurrentNodeId(targetNode.id)
    }
  }, [targetNode, setCurrentNodeId])

  if (!edge) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
          <MousePointer className="h-4 w-4 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No relationship selected</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          Click on any relationship in the graph to view its details
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-x-hidden overflow-y-auto">
      {/* Header */}
      <div className="flex items-center bg-card h-12 shrink-0 sticky w-full top-0 justify-start px-3 gap-2 z-1">
        <Link2 className="h-3 w-3 text-muted-foreground shrink-0" />
        <Input
          key={edge.id}
          ref={labelRef}
          className="h-7 text-sm font-semibold border-0 px-1 focus-visible:ring-1"
          defaultValue={edge.label || 'Relationship'}
          onChange={handleInputChange}
          onFocus={(e) => e.stopPropagation()}
          onBlur={canEdit ? handleBlur : undefined}
          onKeyDown={canEdit ? handleKeyDown : undefined}
          readOnly={!canEdit}
        />
        <div className="grow" />
        {canEdit && (
          <div className="flex items-center">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDelete}
                    className="h-6 w-6 p-0 hover:bg-muted opacity-70 hover:opacity-100 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" strokeWidth={2} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Delete relationship</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-x-hidden">
        {/* Connection Flow */}
        <div className="px-2 py-2">
          <div className="flex items-center gap-2">
            {/* Source Node */}
            <button
              onClick={handleJumpToSource}
              className="flex-1 flex items-center gap-2 p-2 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors group min-w-0"
            >
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-background shrink-0">
                <SourceIcon className="h-3 w-3" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[10px] text-muted-foreground mb-0.5">Source</p>
                <p className="text-xs font-medium truncate group-hover:text-primary transition-colors">
                  {sourceNode?.nodeLabel || 'Unknown'}
                </p>
              </div>
            </button>

            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />

            {/* Target Node */}
            <button
              onClick={handleJumpToTarget}
              className="flex-1 flex items-center gap-2 p-2 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors group min-w-0"
            >
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-background shrink-0">
                <TargetIcon className="h-3 w-3" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[10px] text-muted-foreground mb-0.5">Target</p>
                <p className="text-xs font-medium truncate group-hover:text-primary transition-colors">
                  {targetNode?.nodeLabel || 'Unknown'}
                </p>
              </div>
            </button>
          </div>
        </div>

        <div>
          <CollapsibleSection label="Properties" defaultOpen>
            <PropertyRow label="Label" copyValue={edge.label}>
              <span className="truncate px-1">{edge.label || 'N/A'}</span>
            </PropertyRow>

            {Object.entries(edge.properties ?? {}).map(([key, value]) => (
              <PropertyRow
                key={`${edge.id}-${key}`}
                label={key}
                copyValue={String(value)}
                onRename={canEdit ? (name) => renameProperty(key, name) : undefined}
                onRemove={canEdit ? () => removeProperty(key) : undefined}
              >
                {canEdit ? (
                  <PropertyInput value={String(value)} onBlur={(val) => setProperty(key, val)} />
                ) : (
                  <span className="text-muted-foreground truncate">{String(value)}</span>
                )}
              </PropertyRow>
            ))}
            {canEdit && <AddProperty key={edge.id} onAdd={addProperty} />}

            <PropertyRow label="ID" copyValue={edge.id}>
              <span className="block truncate px-1 font-mono text-xs">{edge.id}</span>
            </PropertyRow>
          </CollapsibleSection>
        </div>
      </div>
    </div>
  )
})

EdgeDetailsPanel.displayName = 'EdgeDetailsPanel'

export default EdgeDetailsPanel
