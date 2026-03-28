import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LineChart, Line, XAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { searchStocks, runCrashTest } from '../lib/api'
import { formatCurrency, formatPercent, formatDate, getReturnColor } from '../lib/utils'

// ─── Crash event definitions ───────────────────────────────────────────────────

const CRASHES = [
  {
    id: 'covid_2020',
    name: 'COVID-19 Crash 2020',
    dateRange: 'Jan 2020 – Dec 2020',
    drop: '−38% at worst',
    description: 'The fastest bear market in history — Nifty fell 38% in 40 days',
    badge: 'Works for all stocks',
    badgeColor: 'green',
  },
  {
    id: 'financial_2008',
    name: 'Global Financial Crisis 2008',
    dateRange: 'Jan 2008 – Jun 2010',
    drop: '−60% at worst',
    description: 'The worst crash in modern Indian market history',
    badge: 'Large caps only',
    badgeColor: 'gray',
  },
  {
    id: 'correction_2022',
    name: 'Post-COVID Correction 2022',
    dateRange: 'Jan 2022 – Jun 2023',
    drop: '−17% at worst',
    description: 'Rate hike fears and global selloff hit Indian markets',
    badge: 'Works for all stocks',
    badgeColor: 'green',
  },
  {
    id: 'correction_2015',
    name: 'China Slowdown 2015–16',
    dateRange: 'Jan 2015 – Dec 2016',
    drop: '−26% at worst',
    description: 'Global commodity crash and Chinese market turmoil',
    badge: 'Large caps only',
    badgeColor: 'gray',
  },
]

// ─── Error helper ──────────────────────────────────────────────────────────────

function friendlyError(err) {
  const raw =
    err?.response?.data?.detail ??
    err?.response?.data?.message ??
    err?.response?.data?.error
  let msg = ''
  if (typeof raw === 'string') msg = raw
  else if (Array.isArray(raw)) msg = raw.map((e) => e?.msg || JSON.stringify(e)).join(', ')
  else if (raw && typeof raw === 'object') msg = JSON.stringify(raw)

  if (!err?.response || err?.code === 'ERR_NETWORK')
    return 'Could not reach the server. Make sure the backend is running at localhost:8000.'
  if (err?.response?.status === 422)
    return msg || 'One or more stocks could not be found. Check the symbols and try again.'
  return msg || err?.message || 'Something went wrong. Please try again.'
}

// ─── SVG Icons ─────────────────────────────────────────────────────────────────

function SearchIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  )
}

function XIcon({ className = 'w-3 h-3' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}

function CheckCircleIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

function XCircleIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

// Crash-specific icons

function CovidIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="6" />
      <line x1="12" y1="18" x2="12" y2="22" />
      <line x1="2" y1="12" x2="6" y2="12" />
      <line x1="18" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" />
      <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
      <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" />
      <line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
    </svg>
  )
}

function BankIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="22" x2="21" y2="22" />
      <line x1="6" y1="18" x2="6" y2="11" />
      <line x1="10" y1="18" x2="10" y2="11" />
      <line x1="14" y1="18" x2="14" y2="11" />
      <line x1="18" y1="18" x2="18" y2="11" />
      <polygon points="12 2 20 7 4 7" />
    </svg>
  )
}

function TrendDownIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  )
}

function GlobeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function CrashIcon({ id }) {
  if (id === 'covid_2020') return <CovidIcon />
  if (id === 'financial_2008') return <BankIcon />
  if (id === 'correction_2022') return <TrendDownIcon />
  if (id === 'correction_2015') return <GlobeIcon />
  return null
}

// ─── Utility components ────────────────────────────────────────────────────────

function SectionLabel({ children }) {
  return (
    <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest mb-2">
      {children}
    </p>
  )
}

function SkeletonBlock({ className = '' }) {
  return <div className={`skeleton-shimmer ${className}`} />
}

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

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function ResultsSkeleton() {
  return (
    <div className="space-y-4">
      <p className="text-[12px] text-center text-[#999999] font-medium tracking-wide py-1">
        Simulating your portfolio through the crash…
      </p>
      <SkeletonBlock className="h-24" />
      <SkeletonBlock className="h-20" />
      <div className="grid grid-cols-2 gap-3">
        <SkeletonBlock className="h-32" />
        <SkeletonBlock className="h-32" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
      </div>
      <SkeletonBlock className="h-80" />
      <SkeletonBlock className="h-24" />
    </div>
  )
}

// ─── Empty state ───────────────────────────────────────────────────────────────

function EmptyResults() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[420px] text-center px-6">
      <svg width="120" height="84" viewBox="0 0 120 84" fill="none" className="mb-6">
        <line x1="10" y1="20" x2="110" y2="20" stroke="#F0F0F0" strokeWidth="1.5" />
        <line x1="10" y1="42" x2="110" y2="42" stroke="#F0F0F0" strokeWidth="1.5" />
        <line x1="10" y1="64" x2="110" y2="64" stroke="#F0F0F0" strokeWidth="1.5" />
        <polyline
          points="10,38 30,36 45,34 55,70 65,74 78,55 95,30 110,22"
          fill="none"
          stroke="#37B67F"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="72" r="3.5" fill="#E53E3E" />
        <circle cx="60" cy="72" r="7" fill="#E53E3E" fillOpacity="0.12" />
      </svg>
      <h3 className="text-[18px] font-semibold text-[#111111] mb-2">
        Select a portfolio and crash event
      </h3>
      <p className="text-[14px] text-[#999999] max-w-xs leading-relaxed">
        We'll show you exactly how your investments would have survived India's biggest market downturns — and what happened if you held vs sold.
      </p>
    </div>
  )
}

// ─── Error banner ──────────────────────────────────────────────────────────────

function ErrorBanner({ message }) {
  return (
    <div className="bg-[#FFF5F5] border border-[#FED7D7] rounded-xl p-4 text-[14px] text-[#E53E3E] leading-relaxed">
      {message}
    </div>
  )
}

// ─── Insufficient data card ────────────────────────────────────────────────────

function InsufficientDataCard({ message, onSelectCrash }) {
  return (
    <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-6 text-center animate-fade-in">
      <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] flex items-center justify-center mx-auto mb-4 text-[#D97706]">
        <CalendarIcon />
      </div>
      <h3 className="text-[16px] font-semibold text-[#111111] mb-2">Historical data unavailable</h3>
      <p className="text-[14px] text-[#666666] leading-relaxed mb-5 max-w-xs mx-auto">{message}</p>
      <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest mb-3">
        These crashes work for all stocks:
      </p>
      <div className="flex gap-2 justify-center flex-wrap">
        <button
          onClick={() => onSelectCrash('covid_2020')}
          className="inline-flex items-center px-4 py-2 rounded-full text-[13px] font-semibold bg-[#37B67F] text-white hover:bg-[#2EA370] transition-all duration-150 active:scale-[0.98]"
        >
          COVID-19 Crash 2020
        </button>
        <button
          onClick={() => onSelectCrash('correction_2022')}
          className="inline-flex items-center px-4 py-2 rounded-full text-[13px] font-semibold bg-[#37B67F] text-white hover:bg-[#2EA370] transition-all duration-150 active:scale-[0.98]"
        >
          Correction 2022
        </button>
      </div>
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

// ─── Allocation bar ────────────────────────────────────────────────────────────

function AllocationBar({ total }) {
  const isExact = total === 100
  const isOver = total > 100
  const barWidth = Math.min(total, 100)
  const barColor = isExact ? '#37B67F' : isOver ? '#E53E3E' : '#F59E0B'

  return (
    <div className="mt-4 pt-4 border-t border-[#F5F5F5]">
      <div className="flex items-center justify-between mb-2">
        {isExact ? (
          <div className="flex items-center gap-1.5 text-[#2EA370]">
            <CheckCircleIcon />
            <span className="text-[14px] font-semibold">100% allocated</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-[#E53E3E]">
            <XCircleIcon />
            <span className="text-[14px] font-semibold">
              {total}% allocated — needs to be 100%
            </span>
          </div>
        )}
      </div>
      <div className="h-1.5 bg-[#F0F0F0] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${barWidth}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  )
}

// ─── Stock search input + dropdown ────────────────────────────────────────────

function StockSearch({ addedSymbols, onAdd }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!query.trim()) { setResults([]); setOpen(false); return }
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await searchStocks(query.trim())
        const list = Array.isArray(res.data) ? res.data : []
        setResults(list)
        setOpen(list.length > 0)
      } catch {
        setResults([]); setOpen(false)
      } finally {
        setSearching(false)
      }
    }, 400)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    function onClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function handleSelect(stock) {
    if (!addedSymbols.has(stock.symbol)) onAdd(stock)
    setQuery(''); setResults([]); setOpen(false)
  }

  const getDisplayName = (s) => s.company_name || s.name || s.companyName || s.symbol

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#BBBBBB] pointer-events-none">
          <SearchIcon />
        </span>
        <input
          type="text"
          placeholder="Search NSE stocks — try RELIANCE, TCS…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          className="w-full bg-white border border-[#EBEBEB] rounded-xl pl-10 pr-10 py-3 text-[15px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-[#FAFFFE] transition-all duration-150 shadow-sm"
        />
        {searching && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 flex gap-[3px]">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1 h-1 rounded-full bg-[#BBBBBB] animate-dot-pulse"
                style={{ animationDelay: `${i * 0.18}s` }}
              />
            ))}
          </span>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#EBEBEB] rounded-xl shadow-elevated z-50 max-h-56 overflow-y-auto scrollbar-hide">
          {results.map((stock) => {
            const isAdded = addedSymbols.has(stock.symbol)
            return (
              <button
                key={stock.symbol}
                onClick={() => handleSelect(stock)}
                disabled={isAdded}
                className={`w-full flex items-center justify-between px-4 h-11 transition-colors duration-100 text-left first:rounded-t-xl last:rounded-b-xl border-b border-[#F8F8F8] last:border-b-0 ${
                  isAdded
                    ? 'bg-[#F0FAF5] cursor-default'
                    : 'hover:bg-[#F8F8F8] cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="bg-[#F5F5F5] text-[#666666] px-2 py-0.5 rounded-full text-[11px] font-mono font-medium flex-shrink-0">
                    {stock.symbol}
                  </span>
                  <span className="text-[14px] text-[#111111] truncate">{getDisplayName(stock)}</span>
                </div>
                {isAdded && (
                  <span className="text-[#37B67F] flex-shrink-0 ml-2">
                    <CheckIcon />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Stock card with weight slider ────────────────────────────────────────────

function StockCard({ stock, onWeightChange, onRemove }) {
  return (
    <div className="bg-white border border-[#EBEBEB] rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="bg-[#F0FAF5] text-[#2EA370] px-2 py-0.5 rounded-full text-[12px] font-mono font-semibold flex-shrink-0">
            {stock.symbol}
          </span>
          <span className="text-[14px] text-[#111111] font-medium truncate">
            {stock.company_name}
          </span>
        </div>
        <button
          onClick={onRemove}
          className="w-6 h-6 flex items-center justify-center text-[#999999] hover:text-[#E53E3E] hover:bg-[#FFF5F5] rounded-full transition-all duration-150 flex-shrink-0 ml-2"
          aria-label={`Remove ${stock.symbol}`}
        >
          <XIcon />
        </button>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={stock.weight}
            onChange={(e) => onWeightChange(Number(e.target.value))}
            className="custom-range w-full"
            style={{
              background: `linear-gradient(to right, #37B67F 0%, #37B67F ${stock.weight}%, #F0F0F0 ${stock.weight}%, #F0F0F0 100%)`,
            }}
          />
        </div>
        <span className="text-[18px] font-bold text-[#2EA370] w-12 text-right tabular-nums flex-shrink-0">
          {stock.weight}%
        </span>
      </div>
    </div>
  )
}

// ─── Results: Verdict banner ───────────────────────────────────────────────────

function VerdictBanner({ heldGain, crashName }) {
  const survived = heldGain >= 0
  if (survived) {
    return (
      <div
        className="rounded-2xl py-6 px-6"
        style={{ background: '#163300', borderLeft: '4px solid #37B67F' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[#37B67F]"><CheckIcon /></span>
          <p className="text-white text-[18px] font-bold leading-tight">
            You would have survived
          </p>
        </div>
        <p className="text-[#7ACA9F] text-[15px] leading-relaxed">
          {`If you held through the ${crashName}, your portfolio recovered fully and ended ${formatPercent(heldGain)} higher.`}
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl py-6 px-6 bg-[#FFFBEB] border-2 border-[#FDE68A]">
      <p className="text-[#92400E] text-[18px] font-bold mb-2 leading-tight">
        You would have recovered most losses
      </p>
      <p className="text-[#B45309] text-[15px] leading-relaxed">
        {`If you held through the ${crashName}, your portfolio ended ${formatPercent(heldGain)} from where it started.`}
      </p>
    </div>
  )
}

// ─── Results: Lesson card ──────────────────────────────────────────────────────

function LessonCard({ lesson }) {
  return (
    <div
      className="bg-white rounded-2xl border border-[#EBEBEB] px-6 py-5 relative overflow-hidden"
      style={{ borderLeft: '4px solid #37B67F' }}
    >
      <span
        className="absolute top-2 left-4 text-[72px] leading-none font-serif text-[#37B67F] select-none pointer-events-none"
        style={{ opacity: 0.08 }}
        aria-hidden
      >
        "
      </span>
      <p className="text-[10px] font-bold text-[#37B67F] uppercase tracking-widest mb-3 relative">
        The Lesson
      </p>
      <p className="text-[17px] italic text-[#333333] leading-[1.7] relative">{lesson}</p>
    </div>
  )
}

// ─── Results: Hold vs Panic Sell ───────────────────────────────────────────────

function HoldVsPanic({ heldGain, panicSoldLoss }) {
  const heldFinal = Math.round(100000 * (1 + heldGain / 100))
  const panicFinal = Math.round(100000 * (1 + panicSoldLoss / 100))
  const breakEven = panicSoldLoss < 0
    ? (Math.abs(panicSoldLoss) / (100 + panicSoldLoss)) * 100
    : 0

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Hold card */}
      <div className="bg-white border-2 border-[#37B67F] rounded-2xl p-5 flex flex-col">
        <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest mb-3">
          If you held
        </p>
        <p className="text-[48px] font-bold leading-none tabular-nums tracking-tight text-[#37B67F] mb-1">
          {formatPercent(heldGain)}
        </p>
        <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest mb-3">
          total return
        </p>
        <p className="text-[15px] text-[#555555] mt-auto">
          ₹1,00,000 →{' '}
          <span className="font-semibold text-[#37B67F]">
            {formatCurrency(heldFinal)}
          </span>
        </p>
      </div>

      {/* Panic sell card */}
      <div className="bg-white border-2 border-[#EBEBEB] rounded-2xl p-5 flex flex-col">
        <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest mb-3">
          If you panic sold
        </p>
        <p className="text-[48px] font-bold leading-none tabular-nums tracking-tight text-[#E53E3E] mb-1">
          {formatPercent(panicSoldLoss)}
        </p>
        <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest mb-3">
          loss locked in
        </p>
        <p className="text-[15px] text-[#555555]">
          ₹1,00,000 →{' '}
          <span className="font-semibold text-[#E53E3E]">{formatCurrency(panicFinal)}</span>
        </p>
        {breakEven > 0 && (
          <p className="text-[12px] text-[#999999] italic mt-2">
            You'd need a +{breakEven.toFixed(1)}% gain just to break even
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Results: Timeline stats ───────────────────────────────────────────────────

function TimelineStats({ daysToBottom, daysToRecover, maxDrawdown }) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 py-4">
      <div className="grid grid-cols-3 divide-x divide-[#F0F0F0]">
        <div className="text-center pr-6">
          <p className="text-[28px] font-bold text-[#111111] tabular-nums leading-tight">
            {daysToBottom ?? '—'}
          </p>
          <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mt-1 leading-snug">
            Days to bottom
          </p>
        </div>
        <div className="text-center px-6">
          <p className="text-[28px] font-bold text-[#111111] tabular-nums leading-tight">
            {daysToRecover ?? '—'}
          </p>
          <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mt-1 leading-snug">
            Days to recover
          </p>
        </div>
        <div className="text-center pl-6">
          <p className="text-[28px] font-bold text-[#E53E3E] tabular-nums leading-tight">
            {formatPercent(maxDrawdown)}
          </p>
          <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mt-1 leading-snug">
            Max drawdown
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Results: Crash chart ──────────────────────────────────────────────────────

function fmtXTick(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
  } catch { return '' }
}

function CrashChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[#F0F0F0] rounded-xl p-3 shadow-elevated text-xs min-w-[170px]">
      <p className="text-[#999999] font-medium mb-2">{formatDate(label)}</p>
      {payload.map((entry) => {
        const change = entry.value - 100
        return (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 mb-1 last:mb-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
              <span className="text-[#666666]">{entry.name}</span>
            </div>
            <span className={`font-semibold ${change >= 0 ? 'text-[#37B67F]' : 'text-[#E53E3E]'}`}>
              {change >= 0 ? '+' : ''}{change.toFixed(1)}%
            </span>
          </div>
        )
      })}
    </div>
  )
}

function CustomChartLegend() {
  return (
    <div className="flex items-center justify-center gap-3 mt-4">
      <div className="flex items-center gap-1.5 bg-[#F0FAF5] text-[#2EA370] px-3 py-1 rounded-full text-[12px] font-semibold">
        <span className="w-2 h-2 rounded-full bg-[#37B67F] flex-shrink-0" />
        Your Portfolio
      </div>
      <div className="flex items-center gap-1.5 bg-[#F5F5F5] text-[#999999] px-3 py-1 rounded-full text-[12px] font-semibold">
        <span className="w-2 h-2 rounded-full bg-[#D4D4D4] flex-shrink-0" />
        Nifty 50
      </div>
    </div>
  )
}

function CrashChart({ chartData, crashName, crashStartDate, bottomDate, recoveryDate }) {
  if (!chartData?.length) return null
  const tickInterval = Math.max(1, Math.floor(chartData.length / 6))

  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 pt-5 pb-4">
      <h3 className="text-[16px] font-semibold text-[#111111] mb-4">
        Portfolio vs Nifty 50 — {crashName}
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData} margin={{ top: 16, right: 4, left: -24, bottom: 4 }}>
          <CartesianGrid strokeDasharray="0" stroke="#F5F5F5" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={fmtXTick}
            tick={{ fontSize: 11, fill: '#BBBBBB' }}
            interval={tickInterval}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CrashChartTooltip />} />

          {crashStartDate && (
            <ReferenceLine
              x={crashStartDate}
              stroke="#BBBBBB"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{ value: 'Crash begins', position: 'insideTopLeft', fontSize: 10, fill: '#999999', dy: -12 }}
            />
          )}
          {bottomDate && (
            <ReferenceLine
              x={bottomDate}
              stroke="#E53E3E"
              strokeWidth={1}
              label={{ value: 'Market low', position: 'insideTopLeft', fontSize: 10, fill: '#E53E3E', dy: -12 }}
            />
          )}
          {recoveryDate && (
            <ReferenceLine
              x={recoveryDate}
              stroke="#37B67F"
              strokeWidth={1}
              label={{ value: 'Recovery', position: 'insideTopLeft', fontSize: 10, fill: '#37B67F', dy: -12 }}
            />
          )}

          <Line
            type="monotone"
            dataKey="portfolio"
            name="Your Portfolio"
            stroke="#37B67F"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 0, fill: '#37B67F' }}
          />
          <Line
            type="monotone"
            dataKey="nifty"
            name="Nifty 50"
            stroke="#D4D4D4"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, fill: '#D4D4D4' }}
          />
        </LineChart>
      </ResponsiveContainer>
      <CustomChartLegend />
      <p className="text-[11px] text-[#BBBBBB] mt-3 text-center">
        Indexed to 100 at crash start. Values above 100 = gain, below 100 = loss.
      </p>
    </div>
  )
}

// ─── Results: Nifty comparison table ──────────────────────────────────────────

function NiftyComparison({ maxDrawdown, heldGain, niftyMaxDrawdown, niftyFinalReturn }) {
  const rows = [
    { label: 'Max Drawdown', yours: maxDrawdown, nifty: niftyMaxDrawdown },
    { label: 'Final Return', yours: heldGain, nifty: niftyFinalReturn },
  ]
  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[#F0F0F0]">
            <th className="text-left px-5 py-3 text-[10px] font-semibold text-[#999999] uppercase tracking-widest w-1/3" />
            <th className="text-right px-5 py-3 text-[10px] font-semibold text-[#111111] uppercase tracking-widest">
              Your Portfolio
            </th>
            <th className="text-right px-5 py-3 text-[10px] font-semibold text-[#999999] uppercase tracking-widest">
              Nifty 50
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.label} className={i < rows.length - 1 ? 'border-b border-[#F5F5F5]' : ''}>
              <td className="px-5 py-3.5 text-[14px] text-[#666666]">{row.label}</td>
              <td className={`px-5 py-3.5 text-right font-mono font-semibold text-[15px] ${getReturnColor(row.yours)}`}>
                {row.yours != null ? formatPercent(row.yours) : '—'}
              </td>
              <td className={`px-5 py-3.5 text-right font-mono font-medium text-[15px] ${getReturnColor(row.nifty)}`}>
                {row.nifty != null ? formatPercent(row.nifty) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function CrashSimulator() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  // Portfolio state
  const [stocks, setStocks] = useState([])
  const [selectedCrash, setSelectedCrash] = useState(null)
  const [preloadBannerName, setPreloadBannerName] = useState(null)

  // Saved portfolios for dropdown
  const [savedPortfolios, setSavedPortfolios] = useState([])
  const [portfoliosLoading, setPortfoliosLoading] = useState(false)

  // Simulation state
  const [results, setResults] = useState(null)
  const [running, setRunning] = useState(false)
  const [runError, setRunError] = useState(null)
  const [insufficientData, setInsufficientData] = useState(null)

  const resultsRef = useRef(null)
  const [toast, setToast] = useState({ visible: false, message: '' })

  // Derived
  const totalWeight = stocks.reduce((sum, s) => sum + s.weight, 0)
  const weightsValid = stocks.length > 0 && totalWeight === 100
  const canRun = weightsValid && selectedCrash !== null && !running
  const addedSymbols = new Set(stocks.map((s) => s.symbol))

  // ── Load preloaded portfolio from navigation state ────────────────────────
  useEffect(() => {
    const preloaded = location.state?.preloadedPortfolio
    if (!preloaded?.stocks?.length) return
    setStocks(
      preloaded.stocks.map((s) => ({
        symbol: s.symbol,
        company_name: s.company_name,
        weight: Number(s.weight_percent),
      }))
    )
    setPreloadBannerName(preloaded.name || 'Your portfolio')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch saved portfolios from Supabase ──────────────────────────────────
  useEffect(() => {
    if (!user) return
    setPortfoliosLoading(true)
    supabase
      .from('portfolios')
      .select('*, portfolio_stocks(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setSavedPortfolios(data ?? []))
      .catch(() => {})
      .finally(() => setPortfoliosLoading(false))
  }, [user])

  function showToast(message) {
    setToast({ visible: true, message })
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500)
  }

  function addStock(stock) {
    setStocks((prev) => [
      ...prev,
      { symbol: stock.symbol, company_name: stock.company_name || stock.name || stock.symbol, weight: 0 },
    ])
  }
  function updateWeight(symbol, weight) {
    setStocks((prev) => prev.map((s) => (s.symbol === symbol ? { ...s, weight } : s)))
  }
  function removeStock(symbol) {
    setStocks((prev) => prev.filter((s) => s.symbol !== symbol))
  }

  function loadSavedPortfolio(portfolioId) {
    const p = savedPortfolios.find((p) => p.id === portfolioId)
    if (!p) return
    setStocks(
      (p.portfolio_stocks ?? []).map((s) => ({
        symbol: s.symbol,
        company_name: s.company_name,
        weight: Number(s.weight_percent),
      }))
    )
    setPreloadBannerName(p.name)
    setResults(null)
    setRunError(null)
  }

  async function executeCrashTest(crashId) {
    setRunning(true)
    setRunError(null)
    setResults(null)
    setInsufficientData(null)

    const requestBody = {
      stocks: stocks.map((s) => ({ symbol: s.symbol, weight: Number(s.weight) })),
      crash: crashId,
    }
    console.log('Crash test request body:', JSON.stringify(requestBody, null, 2))

    try {
      const res = await runCrashTest(requestBody.stocks, requestBody.crash)
      console.log('Crash API Response:', JSON.stringify(res.data, null, 2))
      const data = Array.isArray(res.data) ? res.data[0] : res.data

      if (data?.error === 'insufficient_data') {
        setInsufficientData({
          message: data.message ?? 'One or more stocks in your portfolio do not have enough historical data for this crash period.',
        })
      } else {
        setResults(data)
        if (window.innerWidth < 1024 && resultsRef.current) {
          setTimeout(() => resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
        }
      }
    } catch (err) {
      setRunError(friendlyError(err))
    } finally {
      setRunning(false)
    }
  }

  async function handleRunCrashTest() {
    if (!canRun) return
    await executeCrashTest(selectedCrash)
  }

  function handleSuggestCrash(crashId) {
    setSelectedCrash(crashId)
    executeCrashTest(crashId)
  }

  function resetCrash() {
    setSelectedCrash(null)
    setResults(null)
    setRunError(null)
    setInsufficientData(null)
  }

  function resetAll() {
    setStocks([])
    setSelectedCrash(null)
    setResults(null)
    setRunError(null)
    setInsufficientData(null)
    setPreloadBannerName(null)
  }

  function goToPortfolioLab() {
    navigate('/portfolio-lab', {
      state: {
        preloadedPortfolio: {
          name: preloadBannerName || 'Crash Tested Portfolio',
          stocks: stocks.map((s) => ({
            symbol: s.symbol,
            company_name: s.company_name,
            weight_percent: s.weight,
          })),
        },
      },
    })
  }

  // ── Render results ────────────────────────────────────────────────────────
  function renderResults() {
    if (running) return <ResultsSkeleton />
    if (runError) return <ErrorBanner message={runError} />
    if (insufficientData) return <InsufficientDataCard message={insufficientData.message} onSelectCrash={handleSuggestCrash} />
    if (!results) return <EmptyResults />

    const crashMeta = CRASHES.find((c) => c.id === selectedCrash) ?? {}
    const m = results.metrics ?? {}
    const heldGain = m.held_gain ?? 0
    const panicSoldLoss = m.panic_sold_loss ?? 0
    const maxDrawdown = m.drawdown_at_bottom ?? 0
    const daysToBottom = m.days_to_bottom ?? null
    const daysToRecover = m.days_to_recover ?? null
    const lesson = results.lesson ?? ''
    const chartData = results.chart_data ?? []
    const crashStartDate = results.crash_start_date ?? null
    const bottomDate = results.bottom_date ?? null
    const recoveryDate = results.recovery_date ?? null
    const niftyMaxDrawdown = m.nifty_drawdown ?? null
    const lastPoint = chartData[chartData.length - 1]
    const niftyFinalReturn = lastPoint != null ? lastPoint.nifty - 100 : null

    return (
      <div className="space-y-4 animate-fade-in">
        <VerdictBanner heldGain={heldGain} crashName={crashMeta.name ?? 'this crash'} />
        {lesson && <LessonCard lesson={lesson} />}
        <HoldVsPanic heldGain={heldGain} panicSoldLoss={panicSoldLoss} />
        <TimelineStats daysToBottom={daysToBottom} daysToRecover={daysToRecover} maxDrawdown={maxDrawdown} />
        <CrashChart
          chartData={chartData}
          crashName={crashMeta.name ?? ''}
          crashStartDate={crashStartDate}
          bottomDate={bottomDate}
          recoveryDate={recoveryDate}
        />
        <NiftyComparison
          maxDrawdown={maxDrawdown}
          heldGain={heldGain}
          niftyMaxDrawdown={niftyMaxDrawdown}
          niftyFinalReturn={niftyFinalReturn}
        />

        {/* Post-result actions */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <button
            onClick={resetCrash}
            className="flex-1 h-[44px] rounded-xl text-[15px] font-semibold border border-[#D4D4D4] text-[#111111] hover:bg-[#F8F8F8] hover:border-[#999999] transition-all duration-150 active:scale-[0.98]"
          >
            Test Another Crash
          </button>
          <button
            onClick={resetAll}
            className="flex-1 h-[44px] rounded-xl text-[15px] font-semibold text-[#666666] hover:text-[#111111] transition-all duration-150"
          >
            Change Portfolio
          </button>
          <button
            onClick={goToPortfolioLab}
            className="flex-1 h-[44px] rounded-xl text-[15px] font-semibold text-[#37B67F] hover:text-[#2EA370] transition-all duration-150"
          >
            Analyse in Portfolio Lab →
          </button>
        </div>
      </div>
    )
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="pt-16 bg-[#FAFAFA] min-h-screen">
      <div className="max-w-content mx-auto px-6 lg:px-12 py-10">

        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-[32px] font-bold text-[#111111] tracking-tight leading-tight">
            Crash Simulator
          </h1>
          <p className="text-[16px] text-[#666666] mt-1.5">
            See how your portfolio would have survived India's biggest market crashes.
          </p>
        </div>

        {/* Preload banner */}
        {preloadBannerName && (
          <div className="mb-5 flex items-center justify-between gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-[14px] text-blue-700">
            <span>
              Testing <strong>{preloadBannerName}</strong> — select a crash event below to begin.
            </span>
            <button
              onClick={() => setPreloadBannerName(null)}
              className="text-blue-400 hover:text-blue-600 flex-shrink-0 transition-all duration-150"
              aria-label="Dismiss"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Two-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

          {/* ── Left: Builder ────────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">

            {/* 1. Load saved portfolio */}
            <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-5 py-4">
              <SectionLabel>Load a Saved Portfolio</SectionLabel>
              {portfoliosLoading ? (
                <SkeletonBlock className="h-12" />
              ) : savedPortfolios.length === 0 ? (
                <p className="text-[14px] text-[#999999]">
                  No saved portfolios yet —{' '}
                  <Link
                    to="/portfolio-lab"
                    className="text-[#37B67F] hover:text-[#2EA370] font-semibold transition-all duration-150"
                  >
                    build one in Portfolio Lab
                  </Link>
                </p>
              ) : (
                <div className="relative">
                  <select
                    onChange={(e) => e.target.value && loadSavedPortfolio(e.target.value)}
                    defaultValue=""
                    className="w-full appearance-none bg-white border border-[#EBEBEB] rounded-xl px-4 py-3 pr-10 text-[15px] text-[#111111] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-150 cursor-pointer"
                  >
                    <option value="" disabled>Select a portfolio…</option>
                    {savedPortfolios.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#999999]">
                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                      <path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              )}
            </div>

            {/* 2. Build custom portfolio */}
            <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-5 py-4">
              <SectionLabel>Or Add Stocks Manually</SectionLabel>
              <StockSearch addedSymbols={addedSymbols} onAdd={addStock} />
            </div>

            {/* 3. Stock list */}
            {stocks.length > 0 && (
              <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-5 py-4">
                <SectionLabel>Allocation Weights</SectionLabel>
                <div className="space-y-3">
                  {stocks.map((stock) => (
                    <StockCard
                      key={stock.symbol}
                      stock={stock}
                      onWeightChange={(w) => updateWeight(stock.symbol, w)}
                      onRemove={() => removeStock(stock.symbol)}
                    />
                  ))}
                </div>
                <AllocationBar total={totalWeight} />
              </div>
            )}

            {/* 4. Crash event selector */}
            <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-5 py-4">
              <SectionLabel>Select a Market Crash</SectionLabel>
              <div className="space-y-2">
                {CRASHES.map((crash) => {
                  const isSelected = selectedCrash === crash.id
                  return (
                    <button
                      key={crash.id}
                      onClick={() => setSelectedCrash(crash.id)}
                      className={`w-full text-left rounded-2xl p-5 border-2 transition-all duration-150 ${
                        isSelected
                          ? 'border-[#37B67F] bg-[#F0FAF5]'
                          : 'border-[#EBEBEB] bg-white hover:border-[#D4D4D4] hover:bg-[#FAFAFA]'
                      }`}
                    >
                      {/* Top row: icon + name */}
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${
                            isSelected ? 'bg-[#E6F5EE] text-[#37B67F]' : 'bg-[#F5F5F5] text-[#666666]'
                          }`}
                        >
                          <CrashIcon id={crash.id} />
                        </div>
                        <p className={`text-[16px] font-semibold leading-tight ${isSelected ? 'text-[#163300]' : 'text-[#111111]'}`}>
                          {crash.name}
                        </p>
                      </div>

                      {/* Date range */}
                      <p className="text-[12px] text-[#999999] mb-2">{crash.dateRange}</p>

                      {/* Drop badge */}
                      <div className="mb-2">
                        <span className="bg-[#FFF5F5] text-[#E53E3E] text-[12px] font-semibold px-2 py-0.5 rounded-full">
                          {crash.drop}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-[13px] text-[#555555] mb-2 leading-snug">{crash.description}</p>

                      {/* Data availability badge */}
                      {crash.badge && (
                        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          crash.badgeColor === 'green'
                            ? 'bg-[#F0FAF5] text-[#2EA370]'
                            : 'bg-[#F5F5F5] text-[#999999]'
                        }`}>
                          {crash.badgeColor === 'green' && '✓ '}{crash.badge}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 5. Simulate button */}
            <button
              disabled={!canRun}
              onClick={handleRunCrashTest}
              className={`w-full h-[52px] rounded-xl text-[15px] font-semibold flex items-center justify-center gap-2 transition-all duration-150 ${
                !canRun
                  ? 'bg-[#F0F0F0] text-[#999999] cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white shadow-sm hover:shadow-md active:scale-[0.98]'
              }`}
            >
              {running ? (
                <>
                  Simulating<LoadingDots />
                </>
              ) : (
                'Simulate Crash →'
              )}
            </button>
          </div>

          {/* ── Right: Results ────────────────────────────────────────────── */}
          <div ref={resultsRef} className="lg:col-span-3 scroll-mt-20">
            {renderResults()}
          </div>
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}
