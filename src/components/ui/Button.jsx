/**
 * Button — reusable button component
 *
 * Variants:
 *   primary   → green filled — main CTAs
 *   secondary → outlined — secondary actions
 *   ghost     → text only — subtle actions
 */

const VARIANTS = {
  primary:
    'bg-primary hover:bg-primary-hover text-white font-semibold shadow-sm hover:shadow-md active:scale-[0.98]',
  secondary:
    'bg-transparent border border-[#D4D4D4] text-[#111111] font-medium hover:bg-[#F8F8F8] hover:border-[#999999] active:scale-[0.98]',
  ghost:
    'bg-transparent text-[#666666] hover:text-[#111111] hover:bg-[#F8F8F8] active:scale-[0.98]',
}

export default function Button({
  variant = 'primary',
  children,
  className = '',
  as: Tag = 'button',
  ...props
}) {
  return (
    <Tag
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] px-6 py-3 text-[15px] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  )
}
