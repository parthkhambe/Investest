import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { formatDate, formatPercent, formatCurrency } from '../lib/utils'
import { getLivePerformance } from '../lib/api'
import Button from '../components/ui/Button'

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

// ─── SVG Icons ─────────────────────────────────────────────────────────────────

function BarChartIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="13" width="6" height="8" rx="1.5" fill="currentColor" fillOpacity="0.7" />
      <rect x="9" y="8" width="6" height="13" rx="1.5" fill="currentColor" />
      <rect x="16" y="3" width="6" height="18" rx="1.5" fill="currentColor" fillOpacity="0.85" />
    </svg>
  )
}

function CrashLineIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M2 6L7 6L11 14L15 3L19 10L22 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0 text-[#37B67F]" viewBox="0 0 16 16" fill="none">
      <path d="M13 4L6.5 11.5 3 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── Product Mockup (hero visual) ──────────────────────────────────────────────

function ProductMockup() {
  return (
    <div className="relative w-full max-w-[420px] mx-auto lg:ml-auto select-none">
      {/* Background card */}
      <div
        className="absolute inset-0 rounded-2xl bg-[#F0FAF5]"
        style={{ transform: 'rotate(3.5deg) scale(0.97) translateY(8px)', zIndex: 0 }}
        aria-hidden
      />
      {/* Main card */}
      <div
        className="relative bg-white rounded-2xl p-6 z-10"
        style={{ transform: 'rotate(-1.5deg)', boxShadow: '0 8px 32px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)' }}
      >
        {/* Card header */}
        <div className="flex items-center justify-between mb-5">
          <span className="text-[11px] font-bold text-[#2EA370] uppercase tracking-wider bg-[#F0FAF5] px-3 py-1 rounded-full">
            NIFTY TOP 10 PORTFOLIO
          </span>
          <span className="text-[12px] text-[#999]">5Y</span>
        </div>

        {/* Return */}
        <p className="text-[52px] font-extrabold text-[#37B67F] leading-none tracking-[-0.03em] tabular-nums mb-1">
          +87.4%
        </p>
        <p className="text-[13px] text-[#999] mb-5">5-year return on ₹1,00,000</p>

        {/* Sparkline */}
        <svg viewBox="0 0 280 52" className="w-full h-12 mb-5" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#37B67F" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#37B67F" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,48 C18,46 28,42 48,36 C68,30 76,33 98,24 C120,16 128,20 148,13 C168,6 183,10 204,5 C224,1 250,4 280,2"
            fill="none"
            stroke="#37B67F"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M0,48 C18,46 28,42 48,36 C68,30 76,33 98,24 C120,16 128,20 148,13 C168,6 183,10 204,5 C224,1 250,4 280,2 L280,52 L0,52 Z"
            fill="url(#sparkFill)"
          />
        </svg>

        {/* Stat chips */}
        <div className="flex gap-2 flex-wrap">
          <span className="text-[12px] font-semibold bg-[#F0FAF5] text-[#2EA370] px-2.5 py-1 rounded-lg">
            vs Nifty +25.3%
          </span>
          <span className="text-[12px] font-semibold bg-[#F5F5F5] text-[#666] px-2.5 py-1 rounded-lg">
            CAGR 13.2%
          </span>
          <span className="text-[12px] font-semibold bg-[#F5F5F5] text-[#666] px-2.5 py-1 rounded-lg">
            ₹1L → ₹1.87L
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── Hero (logged-out) ─────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className="bg-[#FAFAFA] px-6 sm:px-12 pt-16">
      <div className="max-w-content mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center py-16 lg:py-24">

        {/* Left: Text */}
        <div className="max-w-[540px]">
          {/* Eyebrow */}
          <span className="inline-flex items-center gap-1.5 bg-[#F0FAF5] text-[#2EA370] text-[12px] font-semibold px-3 py-1 rounded-full mb-7">
            🇮🇳 Built for Indian investors
          </span>

          {/* Headline */}
          <h1 className="text-[44px] sm:text-[56px] font-extrabold text-[#111111] leading-[1.05] tracking-[-0.03em] mb-6">
            Test your portfolio.<br />
            <span className="text-[#37B67F]">Before you invest a rupee.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-[18px] text-[#555555] leading-relaxed max-w-[480px] mb-8">
            Build real portfolios with NSE stocks, backtest them against 20 years of
            market data, and see if they would have survived India's biggest crashes.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-4 mb-7">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 bg-[#37B67F] hover:bg-[#2EA370] text-white font-semibold text-[16px] px-7 rounded-full transition-all duration-150 hover:shadow-md active:scale-[0.98]"
              style={{ height: '52px' }}
            >
              Build Your First Portfolio →
            </Link>
            <Link
              to="/portfolio-lab"
              className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#333] hover:text-[#37B67F] transition-colors duration-150 group"
            >
              See how it works
              <span className="group-hover:translate-x-0.5 transition-transform duration-150 inline-block">→</span>
            </Link>
          </div>

          {/* Trust signals */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-[#999] font-medium">
            <span>✓ Free forever</span>
            <span className="text-[#DDD]">·</span>
            <span>✓ Real NSE data</span>
            <span className="text-[#DDD]">·</span>
            <span>✓ No credit card needed</span>
          </div>
        </div>

        {/* Right: Product mockup */}
        <ProductMockup />
      </div>
    </section>
  )
}

// ─── Stats Bar ─────────────────────────────────────────────────────────────────

const STATS = [
  { value: '1,500+', label: 'NSE stocks searchable' },
  { value: '20 years', label: 'of historical data' },
  { value: '4 market', label: 'crashes to simulate' },
  { value: '100%', label: 'free, always' },
]

function StatsBar() {
  return (
    <section className="bg-white border-y border-[#EBEBEB] py-6 px-6 sm:px-12">
      <div className="max-w-content mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`flex flex-col items-center py-4 text-center ${i < STATS.length - 1 ? 'sm:border-r sm:border-[#EBEBEB]' : ''} ${i < 2 ? 'border-b sm:border-b-0 border-[#F5F5F5]' : ''}`}
            >
              <span className="text-[32px] font-bold text-[#111111] leading-none mb-1 tabular-nums">{stat.value}</span>
              <span className="text-[14px] text-[#666]">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Module Cards ──────────────────────────────────────────────────────────────

const MODULES = [
  {
    Icon: BarChartIcon,
    name: 'Portfolio Lab',
    to: '/portfolio-lab',
    cta: 'Try Portfolio Lab →',
    description:
      'Pick any NSE stocks, assign weights, and see exactly how ₹1,00,000 would have grown over 1, 3, 5, or 10 years. Compare against Nifty 50 automatically.',
    features: [
      'Search 1,500+ NSE stocks',
      'Historical performance vs Nifty 50',
      'Save and track portfolios over time',
    ],
  },
  {
    Icon: CrashLineIcon,
    name: 'Crash Simulator',
    to: '/crash-simulator',
    cta: 'Try Crash Simulator →',
    description:
      "See how your portfolio would have survived the COVID-19 crash, the 2022 correction, and India's biggest market downturns. Hold vs panic sell — the numbers will surprise you.",
    features: [
      'COVID-19 Crash 2020 (−38%)',
      'Post-COVID Correction 2022 (−17%)',
      'Hold vs panic sell comparison',
    ],
  },
]

function ModuleCards() {
  return (
    <section className="py-24 px-6 sm:px-12 bg-[#FAFAFA]">
      <div className="max-w-content mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-[32px] sm:text-[38px] font-bold text-[#111111] tracking-tight mb-3">
            Two modules. One mission.
          </h2>
          <p className="text-[16px] text-[#666] max-w-md mx-auto">
            Build investment conviction before risking real money.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {MODULES.map(({ Icon, name, to, cta, description, features }) => (
            <div
              key={name}
              className="bg-white rounded-2xl border border-[#EBEBEB] shadow-card p-8 flex flex-col hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200"
            >
              {/* Icon */}
              <div className="w-14 h-14 rounded-2xl bg-[#F0FAF5] flex items-center justify-center mb-6 text-[#37B67F]">
                <Icon />
              </div>

              {/* Title + description */}
              <h3 className="text-[22px] font-bold text-[#111111] mb-3">{name}</h3>
              <p className="text-[15px] text-[#555555] leading-relaxed mb-6 flex-1">{description}</p>

              {/* Feature list */}
              <ul className="space-y-2.5 mb-7">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-[14px] text-[#555]">
                    <CheckIcon />
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                to={to}
                className="inline-flex items-center text-[15px] font-semibold text-[#37B67F] hover:text-[#2EA370] transition-colors duration-150"
              >
                {cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── How It Works ──────────────────────────────────────────────────────────────

const STEPS = [
  {
    number: '01',
    tag: 'Build',
    title: 'Pick your stocks',
    description:
      "Search any of 1,500+ NSE-listed stocks. Set your allocation weights. Build the exact portfolio you've been thinking about.",
  },
  {
    number: '02',
    tag: 'Test',
    title: 'See the history',
    description:
      'Instantly see how your portfolio would have performed over 1 to 20 years, compared against Nifty 50 as your benchmark.',
  },
  {
    number: '03',
    tag: 'Decide',
    title: 'Invest with confidence',
    description:
      'Run it through market crashes. See how it recovers. Build conviction before a single rupee is at risk.',
  },
]

function HowItWorks() {
  return (
    <section className="py-24 px-6 sm:px-12 bg-white border-t border-[#EBEBEB]">
      <div className="max-w-content mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-[32px] sm:text-[38px] font-bold text-[#111111] tracking-tight mb-3">
            From idea to conviction in minutes
          </h2>
          <p className="text-[16px] text-[#666]">No finance degree required.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-8">
          {STEPS.map((step) => (
            <div key={step.number} className="relative">
              {/* Big background number */}
              <span
                className="absolute top-0 left-0 text-[80px] font-extrabold leading-none select-none pointer-events-none"
                style={{ color: '#F0F0F0' }}
                aria-hidden
              >
                {step.number}
              </span>
              {/* Content */}
              <div className="relative pt-10 pl-1">
                <span className="inline-block text-[11px] font-semibold text-[#37B67F] uppercase tracking-widest bg-[#F0FAF5] px-2.5 py-0.5 rounded-full mb-3">
                  {step.tag}
                </span>
                <h3 className="text-[20px] font-bold text-[#111111] mb-3">{step.title}</h3>
                <p className="text-[15px] text-[#666666] leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Social Proof ──────────────────────────────────────────────────────────────

function SocialProof() {
  const { user } = useAuth()
  return (
    <section className="bg-[#111111] py-20 px-6 sm:px-12">
      <div className="max-w-content mx-auto text-center">
        <p className="text-[11px] font-semibold text-[#37B67F] uppercase tracking-widest mb-5">
          For India's next generation of investors
        </p>
        <h2 className="text-[42px] sm:text-[52px] font-bold text-white leading-[1.1] tracking-tight mb-5">
          Stop guessing.<br />Start testing.
        </h2>
        <p className="text-[18px] text-[#999999] max-w-[500px] mx-auto leading-relaxed mb-10">
          Every successful long-term investor tests their ideas before committing.
          InvestTest gives you that power for free.
        </p>
        {!user && (
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 bg-white text-[#111111] font-semibold text-[16px] px-8 rounded-full hover:bg-[#37B67F] hover:text-white transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.98]"
            style={{ height: '52px' }}
          >
            Create free account →
          </Link>
        )}
        {user && (
          <Link
            to="/portfolio-lab"
            className="inline-flex items-center gap-2 bg-white text-[#111111] font-semibold text-[16px] px-8 rounded-full hover:bg-[#37B67F] hover:text-white transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.98]"
            style={{ height: '52px' }}
          >
            Go to Portfolio Lab →
          </Link>
        )}
      </div>
    </section>
  )
}

// ─── Footer ────────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="bg-white border-t border-[#EBEBEB] py-12 px-6 sm:px-12">
      <div className="max-w-content mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 pb-8 border-b border-[#EBEBEB]">

          {/* Left: Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-[8px] bg-primary flex items-center justify-center">
                <span className="text-white text-xs font-bold">IT</span>
              </div>
              <span className="text-[#111111] font-bold text-[15px]">InvestTest</span>
            </div>
            <p className="text-[13px] text-[#999] leading-relaxed max-w-[200px]">
              Built for India's next generation of long-term investors.
            </p>
            <p className="text-[12px] text-[#BBB] mt-2">Educational platform. Not financial advice.</p>
          </div>

          {/* Center: Links */}
          <div>
            <p className="text-[11px] font-semibold text-[#999] uppercase tracking-widest mb-4">Navigate</p>
            <nav className="flex flex-col gap-2.5">
              <Link to="/" className="text-[13px] text-[#666] hover:text-[#111] transition-colors duration-150">Home</Link>
              <Link to="/portfolio-lab" className="text-[13px] text-[#666] hover:text-[#111] transition-colors duration-150">Portfolio Lab</Link>
              <Link to="/crash-simulator" className="text-[13px] text-[#666] hover:text-[#111] transition-colors duration-150">Crash Simulator</Link>
              <Link to="/login" className="text-[13px] text-[#666] hover:text-[#111] transition-colors duration-150">Sign In</Link>
            </nav>
          </div>

          {/* Right: Data */}
          <div>
            <p className="text-[11px] font-semibold text-[#999] uppercase tracking-widest mb-4">Data</p>
            <p className="text-[13px] text-[#999] leading-relaxed">
              Data sourced from Yahoo Finance.
            </p>
            <p className="text-[13px] text-[#999] mt-2">
              Built with ♥ for Indian investors.
            </p>
          </div>
        </div>

        <p className="text-[12px] text-[#BBB] pt-6">
          © 2025 InvestTest · For educational purposes only
        </p>
      </div>
    </footer>
  )
}

// ─── Compact portfolio card (logged-in home) ───────────────────────────────────

function CompactPortfolioCard({ portfolio }) {
  const navigate = useNavigate()
  const stocks = portfolio.portfolio_stocks ?? []
  const displayStocks = stocks.slice(0, 3)
  const extraCount = Math.max(0, stocks.length - 3)

  function handleAnalyse() {
    navigate('/portfolio-lab', {
      state: {
        preloadedPortfolio: {
          name: portfolio.name,
          stocks: stocks.map((s) => ({
            symbol: s.symbol,
            company_name: s.company_name,
            weight_percent: s.weight_percent,
          })),
        },
      },
    })
  }

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEB] shadow-card p-5 flex flex-col gap-3 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200">
      <div>
        <p className="text-[15px] font-semibold text-[#111] truncate">{portfolio.name}</p>
        <p className="text-[12px] text-[#999] mt-0.5">{formatDate(portfolio.created_at)}</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {displayStocks.map((s) => (
          <span
            key={s.symbol}
            className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0FAF5] text-[#2EA370]"
          >
            {s.symbol} {s.weight_percent}%
          </span>
        ))}
        {extraCount > 0 && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#F5F5F5] text-[#999]">
            +{extraCount} more
          </span>
        )}
      </div>
      <button
        onClick={handleAnalyse}
        className="w-full text-center bg-[#F0FAF5] text-[#2EA370] font-semibold text-[13px] py-2 rounded-xl hover:bg-[#37B67F] hover:text-white transition-all duration-150 active:scale-[0.98]"
      >
        Analyse
      </button>
    </div>
  )
}

// ─── Logged-in homepage ────────────────────────────────────────────────────────

function LoggedInHome() {
  const { user } = useAuth()
  const [portfolios, setPortfolios] = useState([])
  const [portfolioCount, setPortfolioCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [livePerf, setLivePerf] = useState(null) // null | { loading, data, error }

  const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || ''
  const firstName = fullName.split(' ')[0]
  const greeting = getGreeting()

  useEffect(() => {
    if (!user) return
    async function loadData() {
      try {
        const [recentRes, countRes] = await Promise.all([
          supabase
            .from('portfolios')
            .select('*, portfolio_stocks(*)')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(3),
          supabase
            .from('portfolios')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id),
        ])
        const recent = recentRes.data ?? []
        setPortfolios(recent)
        setPortfolioCount(countRes.count ?? recent.length)

        // Fetch live perf for most recent portfolio only
        if (recent.length > 0) {
          const p = recent[0]
          const stocks = (p.portfolio_stocks ?? []).map((s) => ({
            symbol: s.symbol,
            weight: Number(s.weight_percent),
          }))
          setLivePerf({ loading: true, data: null, error: null })
          getLivePerformance(stocks, p.created_at)
            .then((res) => {
              const d = res.data
              if (d?.error === 'not_enough_data') {
                setLivePerf({ loading: false, data: null, error: 'not_enough_data' })
              } else {
                setLivePerf({ loading: false, data: d, error: null })
              }
            })
            .catch(() => setLivePerf({ loading: false, data: null, error: 'unavailable' }))
        }
      } catch {
        // fail silently
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [user])

  return (
    <div className="pt-16 bg-[#FAFAFA] min-h-screen">

      {/* Greeting */}
      <section className="px-6 sm:px-12 pt-14 pb-10">
        <div className="max-w-content mx-auto">
          <p className="text-[12px] font-semibold text-[#999] uppercase tracking-widest mb-2">{greeting}</p>
          <h1 className="text-[40px] sm:text-[48px] font-bold text-[#111111] leading-[1.1] tracking-tight mb-3">
            {firstName ? `${firstName}.` : 'Welcome back.'}
          </h1>
          <p className="text-[16px] text-[#666] mb-10">
            Your portfolios are being tracked. Pick up where you left off.
          </p>

          {/* Quick stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            {/* Portfolios count */}
            <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 py-5">
              <p className="text-[11px] font-semibold text-[#999] uppercase tracking-widest mb-2">Portfolios saved</p>
              {loading
                ? <div className="h-9 skeleton-shimmer rounded w-12" />
                : <p className="text-[36px] font-bold text-[#111] leading-none tabular-nums">{portfolioCount}</p>
              }
            </div>

            {/* Most recent return */}
            <div
              className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 py-5"
              style={
                livePerf?.data
                  ? { borderLeft: `3px solid ${livePerf.data.total_return >= 0 ? '#37B67F' : '#E53E3E'}` }
                  : {}
              }
            >
              <p className="text-[11px] font-semibold text-[#999] uppercase tracking-widest mb-2">Most recent return</p>
              {!livePerf || livePerf.loading
                ? <div className="h-9 skeleton-shimmer rounded w-20" />
                : livePerf.data
                ? <p className={`text-[36px] font-bold leading-none tabular-nums ${livePerf.data.total_return >= 0 ? 'text-[#37B67F]' : 'text-[#E53E3E]'}`}>
                    {formatPercent(livePerf.data.total_return)}
                  </p>
                : <p className="text-[14px] text-[#999] mt-1">Not enough data yet</p>
              }
            </div>

            {/* Latest portfolio name */}
            <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 py-5">
              <p className="text-[11px] font-semibold text-[#999] uppercase tracking-widest mb-2">Latest portfolio</p>
              {loading
                ? <div className="h-6 skeleton-shimmer rounded w-32 mt-1" />
                : portfolios.length > 0
                ? <p className="text-[20px] font-bold text-[#111] leading-tight truncate mt-0.5">{portfolios[0].name}</p>
                : <p className="text-[14px] text-[#999] mt-1">None saved yet</p>
              }
            </div>
          </div>

          {/* Recent portfolios */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[18px] font-semibold text-[#111111] tracking-tight">Your portfolios</h2>
              <Link to="/my-portfolios" className="text-[14px] text-primary font-medium hover:text-primary-dark transition-colors">
                View all →
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] p-5 space-y-3">
                    <div className="h-4 skeleton-shimmer rounded w-3/5" />
                    <div className="h-3 skeleton-shimmer rounded w-2/5" />
                    <div className="flex gap-1.5">
                      <div className="h-5 skeleton-shimmer rounded-full w-16" />
                      <div className="h-5 skeleton-shimmer rounded-full w-14" />
                    </div>
                    <div className="h-9 skeleton-shimmer rounded-xl" />
                  </div>
                ))}
              </div>
            ) : portfolios.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] p-10 text-center">
                <p className="text-[15px] text-[#999] mb-3">No portfolios saved yet.</p>
                <Link to="/portfolio-lab" className="text-[15px] text-primary font-semibold hover:text-primary-dark transition-colors">
                  Build your first portfolio →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {portfolios.map((p) => (
                  <CompactPortfolioCard key={p.id} portfolio={p} />
                ))}
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" as={Link} to="/portfolio-lab">
              Build new portfolio
            </Button>
            <Button variant="secondary" as={Link} to="/crash-simulator">
              Run crash test
            </Button>
          </div>
        </div>
      </section>

      <ModuleCards />
      <SocialProof />
      <Footer />
    </div>
  )
}

// ─── Logged-out homepage ───────────────────────────────────────────────────────

function LoggedOutHome() {
  return (
    <div className="pt-16">
      <Hero />
      <StatsBar />
      <ModuleCards />
      <HowItWorks />
      <SocialProof />
      <Footer />
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const { user } = useAuth()
  return user ? <LoggedInHome /> : <LoggedOutHome />
}
