/**
 * PageWrapper — wraps every page with:
 *   - Top padding to clear the fixed 64px navbar
 *   - Consistent horizontal padding at each breakpoint
 *   - Max-width constraint (1280px) centred on wide screens
 *   - bg-gray-50 min-h-screen page background
 */

export default function PageWrapper({ children, maxWidth = true, className = '' }) {
  return (
    <div className={`bg-gray-50 min-h-screen pt-16 ${className}`}>
      <div className={maxWidth ? 'max-w-content mx-auto px-6 lg:px-12 py-10' : ''}>
        {children}
      </div>
    </div>
  )
}
