/**
 * formatCurrency — formats a number using Indian numbering system with ₹ symbol
 * e.g. 123456 → "₹1,23,456"
 */
export function formatCurrency(number) {
  if (number === null || number === undefined || isNaN(number)) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(number)
}

/**
 * formatPercent — formats a number as a percentage with explicit sign
 * e.g. 12.4 → "+12.4%"  |  -8.2 → "-8.2%"  |  0 → "0.0%"
 */
export function formatPercent(number) {
  if (number === null || number === undefined || isNaN(number)) return '—'
  const sign = number > 0 ? '+' : ''
  return `${sign}${Number(number).toFixed(1)}%`
}

/**
 * formatDate — formats an ISO date string to human-readable Indian format
 * e.g. "2026-03-24" → "24 Mar 2026"
 */
export function formatDate(dateString) {
  if (!dateString) return '—'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/**
 * getReturnColor — returns the appropriate Tailwind text color class based on
 * whether a return value is positive or negative
 * e.g. 12.4 → "text-primary"  |  -8.2 → "text-danger"  |  0 → "text-gray-400"
 */
export function getReturnColor(percent) {
  if (!percent || percent === 0) return 'text-gray-400'
  return percent > 0 ? 'text-primary' : 'text-danger'
}
