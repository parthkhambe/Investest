import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LineChart, Line } from 'recharts'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { getLivePerformance } from '../lib/api'
import { formatDate, formatCurrency, formatPercent, getReturnColor } from '../lib/utils'

// ─── Icons ─────────────────────────────────────────────────────────────────────

function TrashIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}

// ─── Utility ───────────────────────────────────────────────────────────────────

function LoadingDots() {
  return (
    <span className="inline-flex items-center gap-[3px] ml-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1 h-1 rounded-full bg-current animate-dot-pulse"
          style={{ animationDelay: `${i * 0.18}s` }}
        />
      ))}
    </span>
  )
}

// ─── Skeleton card ─────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] p-6 flex flex-col gap-4">
      {/* Top row */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="h-5 skeleton-shimmer rounded-lg w-3/5 mb-2" />
          <div className="h-3 skeleton-shimmer rounded w-2/5" />
        </div>
        <div className="w-7 h-7 skeleton-shimmer rounded-full ml-3 flex-shrink-0" />
      </div>
      {/* Stock chips */}
      <div className="flex flex-wrap gap-2">
        <div className="h-6 skeleton-shimmer rounded-lg w-24" />
        <div className="h-6 skeleton-shimmer rounded-lg w-20" />
        <div className="h-6 skeleton-shimmer rounded-lg w-16" />
      </div>
      {/* Divider */}
      <div className="h-px bg-[#F5F5F5]" />
      {/* Live perf */}
      <div className="flex items-end justify-between">
        <div className="space-y-1.5 flex-1">
          <div className="h-3 skeleton-shimmer rounded w-20" />
          <div className="h-7 skeleton-shimmer rounded-lg w-16" />
          <div className="h-3 skeleton-shimmer rounded w-20" />
          <div className="h-3 skeleton-shimmer rounded w-28" />
        </div>
        <div className="h-11 w-24 skeleton-shimmer rounded-lg flex-shrink-0" />
      </div>
      {/* Buttons */}
      <div className="flex flex-col gap-2">
        <div className="h-11 skeleton-shimmer rounded-xl" />
        <div className="h-10 skeleton-shimmer rounded-xl" />
      </div>
    </div>
  )
}

// ─── Empty state ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <svg width="100" height="84" viewBox="0 0 100 84" fill="none" className="mb-6">
        {/* Folder body */}
        <path
          d="M8 28 Q8 22 14 22 L36 22 L42 16 H86 Q92 16 92 22 V70 Q92 76 86 76 H14 Q8 76 8 70 Z"
          fill="#F0FAF5"
          stroke="#BBE9D5"
          strokeWidth="1.5"
        />
        {/* Chart line inside folder */}
        <polyline
          points="24,60 34,50 44,54 54,40 64,45 76,34"
          fill="none"
          stroke="#37B67F"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="76" cy="34" r="3" fill="#37B67F" />
        {/* Folder tab */}
        <path
          d="M8 28 Q8 22 14 22 L36 22 L42 16 H56 L56 22 H8"
          fill="#E6F5EE"
        />
      </svg>
      <h3 className="text-[20px] font-bold text-[#111111] mb-2">No portfolios yet</h3>
      <p className="text-[14px] text-[#999999] max-w-xs leading-relaxed mb-6">
        Build your first portfolio in Portfolio Lab and save it here. We'll start tracking its performance from day one.
      </p>
      <Link
        to="/portfolio-lab"
        className="h-[48px] px-7 rounded-xl text-[15px] font-semibold bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-150 inline-flex items-center"
      >
        Build your first portfolio →
      </Link>
    </div>
  )
}

// ─── Error banner ──────────────────────────────────────────────────────────────

function ErrorBanner({ message }) {
  return (
    <div className="bg-[#FFF5F5] border border-[#FED7D7] rounded-xl p-4 text-[14px] text-[#E53E3E]">
      {message}
    </div>
  )
}

// ─── Toast ─────────────────────────────────────────────────────────────────────

function Toast({ message, visible }) {
  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#111111] text-white text-[14px] px-5 py-3 rounded-xl shadow-elevated z-50 whitespace-nowrap transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
      }`}
    >
      {message}
    </div>
  )
}

// ─── Sparkline ─────────────────────────────────────────────────────────────────

function SparkLine({ chartData, positive }) {
  if (!chartData?.length) return null
  const color = positive ? '#37B67F' : '#E53E3E'
  return (
    <LineChart width={100} height={44} data={chartData}>
      <Line
        type="monotone"
        dataKey="portfolio"
        stroke={color}
        strokeWidth={1.5}
        dot={false}
        isAnimationActive={false}
      />
    </LineChart>
  )
}

// ─── Live performance section ──────────────────────────────────────────────────

function LivePerfSection({ perf }) {
  if (!perf || perf.loading) {
    return (
      <div className="flex items-end justify-between">
        <div className="space-y-1.5 flex-1">
          <div className="h-3 skeleton-shimmer rounded w-20" />
          <div className="h-7 skeleton-shimmer rounded-lg w-16" />
          <div className="h-3 skeleton-shimmer rounded w-20" />
          <div className="h-3 skeleton-shimmer rounded w-28" />
        </div>
        <div className="h-11 w-24 skeleton-shimmer rounded-lg flex-shrink-0" />
      </div>
    )
  }

  if (perf.error === 'not_enough_data') {
    return (
      <div>
        <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mb-2">
          Since Creation
        </p>
        <p className="text-[13px] text-[#999999] italic">Tracking starts soon</p>
      </div>
    )
  }

  if (perf.error) {
    return (
      <div>
        <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mb-2">
          Since Creation
        </p>
        <p className="text-[13px] text-[#999999]">Performance data unavailable</p>
      </div>
    )
  }

  const { total_return, days_tracked, current_value, chart_data } = perf.data
  const positive = total_return >= 0
  const finalValue = current_value ?? Math.round(100000 * (1 + total_return / 100))

  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mb-1.5">
          Since Creation
        </p>
        <p className={`text-[28px] font-bold leading-none tabular-nums ${getReturnColor(total_return)}`}>
          {formatPercent(total_return)}
        </p>
        <p className="text-[13px] text-[#999999] mt-1">{days_tracked} days</p>
        <p className="text-[14px] text-[#555555] mt-0.5">
          ₹1,00,000 →{' '}
          <span className={`font-semibold ${getReturnColor(total_return)}`}>
            {formatCurrency(finalValue)}
          </span>
        </p>
      </div>
      <div className="flex-shrink-0">
        <SparkLine chartData={chart_data} positive={positive} />
      </div>
    </div>
  )
}

// ─── Portfolio card ────────────────────────────────────────────────────────────

function PortfolioCard({ portfolio, onDeleted, perf }) {
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const stocks = portfolio.portfolio_stocks ?? []
  const displayStocks = stocks.slice(0, 4)
  const extraCount = Math.max(0, stocks.length - 4)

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

  function handleCrashTest() {
    navigate('/crash-simulator', {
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

  async function handleDelete() {
    setDeleting(true)
    setDeleteError(null)
    try {
      const { error: stocksErr } = await supabase
        .from('portfolio_stocks')
        .delete()
        .eq('portfolio_id', portfolio.id)
      if (stocksErr) throw stocksErr

      const { error: portErr } = await supabase
        .from('portfolios')
        .delete()
        .eq('id', portfolio.id)
      if (portErr) throw portErr

      onDeleted(portfolio.id)
    } catch {
      setDeleteError('Delete failed. Please try again.')
      setDeleting(false)
      setConfirming(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] p-6 flex flex-col hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200">

      {/* Top row: name + date + trash */}
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[18px] font-bold text-[#111111] truncate leading-tight">
            {portfolio.name}
          </h3>
          <p className="text-[12px] text-[#999999] mt-0.5">
            {formatDate(portfolio.created_at)}
          </p>
        </div>
        {!confirming && (
          <button
            onClick={() => setConfirming(true)}
            className="w-7 h-7 flex items-center justify-center text-[#CCCCCC] hover:text-[#E53E3E] hover:bg-[#FFF5F5] rounded-full transition-colors duration-150 flex-shrink-0 ml-3"
            aria-label="Delete portfolio"
          >
            <TrashIcon />
          </button>
        )}
      </div>

      {/* Stock chips */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {displayStocks.map((s) => (
          <span
            key={s.symbol}
            className="inline-flex items-center gap-1 bg-[#F5F5F5] px-2 py-1 rounded-lg text-[12px]"
          >
            <span className="font-mono font-semibold text-[#333333]">{s.symbol}</span>
            <span className="text-[#37B67F] font-semibold">{s.weight_percent}%</span>
          </span>
        ))}
        {extraCount > 0 && (
          <span className="inline-flex items-center px-2 py-1 rounded-lg text-[12px] bg-[#F5F5F5] text-[#999999] font-semibold">
            +{extraCount} more
          </span>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-[#F5F5F5] mb-4" />

      {/* Live performance */}
      <LivePerfSection perf={perf} />

      {/* Action buttons area */}
      <div className="mt-auto pt-4">
        {/* Delete confirmation — slides down */}
        <div
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{
            maxHeight: confirming ? '130px' : '0px',
            opacity: confirming ? 1 : 0,
          }}
        >
          <div className="pb-3">
            <p className="text-[14px] text-[#E53E3E] font-semibold mb-3 leading-snug">
              Delete this portfolio? This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 h-[38px] rounded-lg bg-[#E53E3E] text-white text-[14px] font-semibold hover:bg-[#C53030] transition-all duration-150 disabled:opacity-60 flex items-center justify-center"
              >
                {deleting ? <>Deleting<LoadingDots /></> : 'Yes, delete'}
              </button>
              <button
                onClick={() => { setConfirming(false); setDeleteError(null) }}
                disabled={deleting}
                className="flex-1 h-[38px] rounded-lg border border-[#D4D4D4] text-[14px] font-medium text-[#666666] hover:bg-[#F8F8F8] transition-all duration-150 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
            {deleteError && (
              <p className="text-[12px] text-[#E53E3E] mt-2">{deleteError}</p>
            )}
          </div>
        </div>

        {/* Normal action buttons */}
        {!confirming && (
          <div className="flex flex-col gap-2">
            <button
              onClick={handleAnalyse}
              className="w-full h-[44px] rounded-xl text-[15px] font-semibold bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-150"
            >
              Analyse Performance →
            </button>
            <button
              onClick={handleCrashTest}
              className="w-full h-[40px] rounded-xl text-[15px] font-semibold border border-[#D4D4D4] text-[#111111] hover:bg-[#F8F8F8] hover:border-[#999999] transition-all duration-150 active:scale-[0.98]"
            >
              Run Crash Test
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MyPortfolios() {
  const { user } = useAuth()
  const [portfolios, setPortfolios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [livePerf, setLivePerf] = useState({})
  const [toast, setToast] = useState({ visible: false, message: '' })

  useEffect(() => {
    if (user) fetchPortfolios()
  }, [user])

  async function fetchPortfolios() {
    setLoading(true)
    setError(null)
    try {
      const { data, error: err } = await supabase
        .from('portfolios')
        .select('*, portfolio_stocks(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (err) throw err
      const list = data ?? []
      setPortfolios(list)
      if (list.length > 0) fetchAllLivePerf(list)
    } catch {
      setError('Could not load your portfolios. Please refresh and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function fetchAllLivePerf(list) {
    const initial = {}
    list.forEach((p) => { initial[p.id] = { loading: true, data: null, error: null } })
    setLivePerf(initial)

    const settled = await Promise.allSettled(
      list.map((p) =>
        getLivePerformance(
          (p.portfolio_stocks ?? []).map((s) => ({ symbol: s.symbol, weight: Number(s.weight_percent) })),
          p.created_at,
        )
      )
    )

    const updated = {}
    list.forEach((p, i) => {
      const result = settled[i]
      if (result.status === 'fulfilled') {
        const d = result.value.data
        if (d?.error === 'not_enough_data') {
          updated[p.id] = { loading: false, data: null, error: 'not_enough_data' }
        } else {
          updated[p.id] = { loading: false, data: d, error: null }
        }
      } else {
        updated[p.id] = { loading: false, data: null, error: 'unavailable' }
      }
    })
    setLivePerf(updated)
  }

  function handleDeleted(portfolioId) {
    setPortfolios((prev) => prev.filter((p) => p.id !== portfolioId))
    setLivePerf((prev) => {
      const next = { ...prev }
      delete next[portfolioId]
      return next
    })
    setToast({ visible: true, message: 'Portfolio deleted' })
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500)
  }

  return (
    <div className="pt-16 bg-[#FAFAFA] min-h-screen">
      <div className="max-w-content mx-auto px-6 lg:px-12 py-10">

        {/* Page header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-[32px] font-bold text-[#111111] tracking-tight leading-tight">
              My Portfolios
            </h1>
            <p className="text-[15px] text-[#666666] mt-1.5">Track your saved strategies</p>
          </div>
          <Link
            to="/portfolio-lab"
            className="h-[44px] px-5 rounded-xl text-[15px] font-semibold bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-150 inline-flex items-center flex-shrink-0 mt-1"
          >
            Build new portfolio →
          </Link>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : error ? (
          <ErrorBanner message={error} />
        ) : portfolios.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolios.map((portfolio) => (
              <PortfolioCard
                key={portfolio.id}
                portfolio={portfolio}
                onDeleted={handleDeleted}
                perf={livePerf[portfolio.id]}
              />
            ))}
          </div>
        )}
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}
