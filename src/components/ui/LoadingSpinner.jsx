/**
 * LoadingSpinner — pulsing green dot for async loading states
 *
 * Sizes:
 *   sm  → 8px  — inline inside buttons
 *   md  → 12px — card-level loading (default)
 *   lg  → 20px — full-page loading
 */

const SIZES = {
  sm: 'w-2 h-2',
  md: 'w-3 h-3',
  lg: 'w-5 h-5',
}

export default function LoadingSpinner({ size = 'md', className = '' }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <span
        className={`${SIZES[size]} rounded-full bg-primary animate-dot-pulse`}
        role="status"
        aria-label="Loading"
      />
    </div>
  )
}
