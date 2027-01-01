import { type JSX, useCallback } from 'react'
import { useNodesDisplaySettings, TYPE_TO_ICON } from '@/stores/node-display-settings'
import { useGraphSettingsStore } from '@/stores/graph-settings-store'
import type { NodeShape } from '@/types'
import * as LucideIcons from 'lucide-react'
import { cn } from '@/lib/utils'

export type IconType = string

export type UseIconOptions = {
  nodeColor?: string | null
  nodeIcon?: string | null
  nodeImage?: string | null
  nodeShape?: NodeShape | null
}

interface IconProps {
  className?: string
  size?: number
  style?: React.CSSProperties
  color?: string
  type?: string
}

const DEFAULT_SIZE = 24
const DEFAULT_COLOR = '#FFFFFF'
const BORDER_RATIO = 16
const BACKGROUND_PADDING = 8

// same outlines as the canvas renderer (graph/node/node-renderer.ts)
const SHAPE_STYLES: Record<NodeShape, React.CSSProperties> = {
  circle: { borderRadius: '50%' },
  square: {},
  hexagon: { clipPath: 'polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)' },
  triangle: { clipPath: 'polygon(50% 6.7%, 100% 93.3%, 0 93.3%)' }
}

export const useIcon = (type: IconType, options?: UseIconOptions) => {
  const { nodeColor, nodeIcon, nodeImage, nodeShape } = options ?? {}

  // Subscribe to store changes
  const colors = useNodesDisplaySettings((s) => s.colors)
  const customIcons = useNodesDisplaySettings((s) => s.customIcons)
  const isOutlined = useGraphSettingsStore((s) => s.forceSettings.nodeOutlined?.value ?? false)

  // Priority: nodeIcon (if valid Lucide) -> customIcons[type] -> TYPE_TO_ICON[type] -> default
  const iconName =
    (nodeIcon && nodeIcon in LucideIcons ? nodeIcon : null) ||
    customIcons[type] ||
    TYPE_TO_ICON[type] ||
    TYPE_TO_ICON.default

  return useCallback(
    ({ className = '', size = DEFAULT_SIZE, style, color }: IconProps): JSX.Element => {
      // Priority for color: color prop -> nodeColor -> colors[type] -> default
      const resolvedColor =
        color || nodeColor || colors[type as keyof typeof colors] || DEFAULT_COLOR

      const containerSize = size + BACKGROUND_PADDING
      const shape = SHAPE_STYLES[nodeShape ?? 'circle']
      const box: React.CSSProperties = {
        width: containerSize,
        height: containerSize,
        minWidth: containerSize,
        minHeight: containerSize,
        ...shape
      }

      // Priority: nodeImage first - images are returned directly (no background)
      if (nodeImage) {
        return (
          <img
            src={nodeImage}
            className={cn('object-cover shrink-0', className)}
            style={{ ...box, ...style }}
            alt={`${type} icon`}
          />
        )
      }

      const LucideIcon = (LucideIcons as any)[iconName] as React.ComponentType<{
        size?: number
        className?: string
      }>
      const icon = (
        <LucideIcon
          size={size * 0.7}
          className={cn('shrink-0', isOutlined ? 'text-foreground' : 'text-white', className)}
        />
      )

      if (!isOutlined) {
        return (
          <div
            className="flex shrink-0 items-center justify-center"
            style={{ ...box, background: resolvedColor, ...style }}
          >
            {icon}
          </div>
        )
      }

      // two stacked shapes: a CSS border would be cut off by the clip path
      const borderWidth = Math.max(1, size / BORDER_RATIO)
      return (
        <div
          className="flex shrink-0 items-center justify-center"
          style={{ ...box, background: resolvedColor, ...style }}
        >
          <div
            className="flex items-center justify-center bg-card"
            style={{
              ...shape,
              width: containerSize - borderWidth * 2,
              height: containerSize - borderWidth * 2
            }}
          >
            {icon}
          </div>
        </div>
      )
    },
    [type, nodeImage, nodeColor, nodeShape, colors, iconName, isOutlined]
  )
}
