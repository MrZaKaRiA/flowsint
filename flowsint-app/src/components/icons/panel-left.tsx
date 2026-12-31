import { forwardRef, type SVGProps } from 'react'

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string
}

/**
 * PanelLeft - rounded outer frame, left section filled solid.
 *
 * Single-path construction with `fill-rule="evenodd"` so the frame ring
 * and the filled left block are one continuous shape - no shared edge
 * between two fills, no subpixel seam, no gap.
 *
 * Geometry (24x24 viewBox):
 * - Outer perimeter: rounded rect at (3,3)-(21,21), rx 3.5.
 * - Cutout (the EMPTY right section): rounded rect at (9,5)-(19,19),
 *   rx 1.5 on the right corners, square on the left (= divider edge).
 * - Ring thickness = 2px (outer 3.5 − inner 1.5).
 *
 * Root `opacity={0.5}` → frame and filled block render at identical
 * alpha. No stroke, no compounding.
 *
 * `strokeWidth` accepted for Lucide API parity but unused (this icon
 * is fill-based).
 */
export const PanelLeftIcon = forwardRef<SVGSVGElement, IconProps>(
  ({ size = 24, strokeWidth: _sw, ...rest }, ref) => (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      opacity={0.5}
      {...rest}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3 6.5 A3.5 3.5 0 0 1 6.5 3 H17.5 A3.5 3.5 0 0 1 21 6.5 V17.5 A3.5 3.5 0 0 1 17.5 21 H6.5 A3.5 3.5 0 0 1 3 17.5 Z M9 5 H17.5 A1.5 1.5 0 0 1 19 6.5 V17.5 A1.5 1.5 0 0 1 17.5 19 H9 Z"
      />
    </svg>
  )
)
PanelLeftIcon.displayName = 'PanelLeftIcon'
