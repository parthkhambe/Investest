/**
 * EmptyState — shown when a list or section has no data
 *
 * Props:
 *   icon        → emoji or JSX icon to display at top
 *   title       → short heading (required)
 *   description → supporting text explaining the empty state
 *   action      → optional CTA button/link JSX
 *
 * Usage:
 *   <EmptyState
 *     icon="📭"
 *     title="No stocks added yet"
 *     description="Search for any NSE stock and add it to your portfolio."
 *     action={<Button onClick={openSearch}>Search Stocks</Button>}
 *   />
 */

export default function EmptyState({ icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-6 text-center ${className}`}>
      {icon && (
        <div className="text-5xl mb-4" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-gray-400 max-w-xs leading-relaxed mb-6">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  )
}
