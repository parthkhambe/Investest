import { Link } from 'react-router-dom'

function CheckIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}

const FEATURES = [
  '1,500+ NSE stocks',
  '20 years of historical data',
  'Free forever',
]

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex">

      {/* ── Left panel — hidden on mobile ──────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0A2416] flex-col items-center justify-center px-16 relative min-h-screen">
        {/* Logo */}
        <div className="absolute top-8 left-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#37B67F] flex items-center justify-center">
              <span className="text-white text-[13px] font-bold tracking-tight">IT</span>
            </div>
            <span className="text-white font-bold text-[16px]">InvestTest</span>
          </Link>
        </div>

        {/* Quote + features */}
        <div className="max-w-sm text-center">
          <p className="text-white text-[28px] font-bold leading-[1.3] mb-10">
            "The best investors test their ideas before risking real money."
          </p>

          <div className="space-y-4 text-left inline-block">
            {FEATURES.map((f) => (
              <div key={f} className="flex items-center gap-3">
                <span className="text-[#37B67F]">
                  <CheckIcon />
                </span>
                <span className="text-white text-[15px]">{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="absolute bottom-8 text-[12px] text-[#37B67F]">
          Educational platform · Not financial advice
        </p>
      </div>

      {/* ── Right panel ─────────────────────────────────────────────────── */}
      <div className="flex-1 lg:w-1/2 bg-white flex flex-col min-h-screen">
        {/* Mobile logo */}
        <div className="lg:hidden px-6 pt-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#37B67F] flex items-center justify-center">
              <span className="text-white text-[13px] font-bold tracking-tight">IT</span>
            </div>
            <span className="text-[#111111] font-bold text-[16px]">InvestTest</span>
          </Link>
        </div>

        {/* Centered form area */}
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-[400px]">
            {children}
          </div>
        </div>
      </div>

    </div>
  )
}
