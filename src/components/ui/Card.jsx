/**
 * Card — reusable card wrapper
 *
 * Standard card: white background, 16px radius, subtle border + shadow.
 * `hover` prop adds lift on hover (for clickable cards).
 * `padding="none"` opts out of default padding.
 */

export default function Card({
  children,
  hover = false,
  padding = 'default',
  className = '',
  ...props
}) {
  const paddingClass = padding === 'none' ? '' : 'p-6'
  const hoverClass = hover
    ? 'hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer'
    : ''

  return (
    <div
      className={`bg-surface rounded-2xl border border-[#EBEBEB] shadow-card transition-all duration-200 ${paddingClass} ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
