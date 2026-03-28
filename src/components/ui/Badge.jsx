/**
 * Badge — small pill badge for status labels, tags, and highlights
 *
 * Variants:
 *   green  → positive states (gains, active, success)
 *   red    → negative states (losses, errors, danger)
 *   gray   → neutral states (inactive, pending, info)
 *   yellow → warning states (caution, moderate risk)
 *
 * Usage:
 *   <Badge variant="green">+12.4%</Badge>
 *   <Badge variant="red">-8.2%</Badge>
 *   <Badge variant="gray">Coming Soon</Badge>
 */

const VARIANTS = {
  green: 'bg-primary/10 text-primary-dark',
  red: 'bg-danger/10 text-danger',
  gray: 'bg-gray-100 text-gray-700',
  yellow: 'bg-warning/10 text-warning',
}

export default function Badge({ variant = 'gray', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
