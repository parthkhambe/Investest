import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LineChart, Line, XAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Label,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { searchStocks, getPortfolioPerformance, getLivePerformance } from '../lib/api'
import { formatCurrency, formatPercent, formatDate, getReturnColor } from '../lib/utils'

// ─── Constants ─────────────────────────────────────────────────────────────────

const PERIODS = ['1Y', '3Y', '5Y', '10Y']

const PERIOD_LABELS = { '1Y': '1 year', '3Y': '3 years', '5Y': '5 years', '10Y': '10 years' }

const PIE_COLORS = [
  '#37B67F', '#3B82F6', '#8B5CF6', '#F59E0B',
  '#EF4444', '#EC4899', '#14B8A6', '#F97316',
]

const LOADING_MESSAGES = [
  'Pulling 20 years of NSE data…',
  'Running calculations…',
]

// ─── Icons ─────────────────────────────────────────────────────────────────────

function SearchIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  )
}

function XIcon({ className = 'w-3.5 h-3.5' }) {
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

// ─── Empty state illustration ──────────────────────────────────────────────────

function ChartIllustration() {
  return (
    <svg width="140" height="96" viewBox="0 0 140 96" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="12" y1="24" x2="128" y2="24" stroke="#F0F0F0" strokeWidth="1.5" />
      <line x1="12" y1="48" x2="128" y2="48" stroke="#F0F0F0" strokeWidth="1.5" />
      <line x1="12" y1="72" x2="128" y2="72" stroke="#F0F0F0" strokeWidth="1.5" />
      <polyline
        points="12,76 32,66 52,58 72,44 92,30 112,20 128,14"
        fill="none"
        stroke="#37B67F"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points="12,76 32,66 52,58 72,44 92,30 112,20 128,14 128,84 12,84"
        fill="#37B67F"
        fillOpacity="0.07"
      />
      <circle cx="128" cy="14" r="4" fill="#37B67F" />
      <polyline
        points="12,76 35,74 60,70 80,65 105,60 128,56"
        fill="none"
        stroke="#D4D4D4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="4 3"
      />
    </svg>
  )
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

// ─── Skeleton loaders ──────────────────────────────────────────────────────────

function ResultsSkeleton({ phase = 0 }) {
  return (
    <div className="space-y-4">
      <p className="text-[12px] text-center text-[#999999] font-medium tracking-wide py-1">
        {LOADING_MESSAGES[phase]}
      </p>
      <SkeletonBlock className="h-28" />
      <div className="grid grid-cols-3 gap-3">
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-24" />
      </div>
      <SkeletonBlock className="h-72" />
      <div className="grid grid-cols-3 gap-3">
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
      </div>
      <SkeletonBlock className="h-56" />
    </div>
  )
}

// ─── Summary card (used in Since I Saved This tab) ─────────────────────────────

function SummaryCard({ label, value, sub, valueClass = 'text-gray-900' }) {
  const accentColor = valueClass.includes('primary')
    ? '#37B67F'
    : valueClass.includes('danger')
    ? '#E53E3E'
    : '#EBEBEB'
  return (
    <div
      className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-5 py-4 flex flex-col gap-1"
      style={{ borderLeft: `3px solid ${accentColor}` }}
    >
      <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest">{label}</p>
      <p className={`text-[26px] font-bold leading-tight tracking-tight tabular-nums ${valueClass}`}>{value}</p>
      {sub && <p className="text-[12px] text-[#999999]">{sub}</p>}
    </div>
  )
}

// ─── Historical results metric cards ───────────────────────────────────────────

function HeroMetricCard({ label, value, sub, positive }) {
  const color = positive == null ? '#111111' : positive ? '#37B67F' : '#E53E3E'
  return (
    <div
      className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 py-5 flex flex-col gap-1.5"
      style={{ borderLeft: '4px solid #37B67F' }}
    >
      <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest">{label}</p>
      <p className="text-[56px] font-bold leading-none tabular-nums tracking-tight" style={{ color }}>
        {value}
      </p>
      {sub && <p className="text-[14px] text-[#666666]">{sub}</p>}
    </div>
  )
}

function SmallMetricCard({ label, value, sub, arrow, positive }) {
  const color = positive == null ? '#111111' : positive ? '#37B67F' : '#E53E3E'
  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-4 py-4 flex flex-col gap-1">
      <p className="text-[11px] font-semibold text-[#999999] uppercase tracking-widest leading-tight">{label}</p>
      <p className="text-[24px] font-bold leading-tight tabular-nums tracking-tight" style={{ color }}>
        {arrow && <span className="mr-0.5">{arrow}</span>}
        {value}
      </p>
      {sub && <p className="text-[12px] text-[#999999] leading-tight">{sub}</p>}
    </div>
  )
}

// ─── Chart tooltip ─────────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[#F0F0F0] rounded-xl p-3 shadow-elevated text-xs min-w-[180px]">
      <p className="text-[#999999] font-medium mb-2.5">{formatDate(label)}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 mb-1.5 last:mb-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="text-[#666666]">{entry.name}</span>
          </div>
          <span className="font-semibold text-[#111111]">{formatCurrency(entry.value)}</span>
        </div>
      ))}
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

function fmtXTick(dateStr) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
  } catch { return '' }
}

function PerformanceChart({ history, period }) {
  if (!history?.length) return null
  const tickInterval = Math.max(1, Math.floor(history.length / 6))
  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 pt-5 pb-4">
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="text-[16px] font-semibold text-[#111111]">Portfolio vs Nifty 50</h3>
        <p className="text-[12px] text-[#999999]">{PERIOD_LABELS[period] ?? period} performance</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={history} margin={{ top: 4, right: 4, left: -16, bottom: 4 }}>
          <CartesianGrid strokeDasharray="0" stroke="#F5F5F5" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={fmtXTick}
            tick={{ fontSize: 11, fill: '#BBBBBB' }}
            interval={tickInterval}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<ChartTooltip />} />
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
    </div>
  )
}

// ─── Risk metrics row ──────────────────────────────────────────────────────────

function RiskMetrics({ maxDrawdown, bestDay, worstDay }) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 py-4">
      <div className="grid grid-cols-3 divide-x divide-[#F0F0F0]">
        <div className="text-center pr-6">
          <p className="text-[22px] font-bold tabular-nums text-[#E53E3E]">{formatPercent(maxDrawdown)}</p>
          <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mt-1">Max Drawdown</p>
        </div>
        <div className="text-center px-6">
          <p className="text-[22px] font-bold tabular-nums text-[#37B67F]">{formatPercent(bestDay)}</p>
          <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mt-1">Best Day</p>
        </div>
        <div className="text-center pl-6">
          <p className="text-[22px] font-bold tabular-nums text-[#E53E3E]">{formatPercent(worstDay)}</p>
          <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mt-1">Worst Day</p>
        </div>
      </div>
    </div>
  )
}

// ─── Live perf chart (indexed to 100, not ₹) ──────────────────────────────────

function LivePerfTooltip({ active, payload, label }) {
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

function LivePerfChart({ chartData }) {
  if (!chartData?.length) return null
  const tickInterval = Math.max(1, Math.floor(chartData.length / 6))
  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 pt-5 pb-4">
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="text-[16px] font-semibold text-[#111111]">Portfolio vs Nifty 50</h3>
        <p className="text-[12px] text-[#999999]">since saving</p>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 4, right: 4, left: -16, bottom: 4 }}>
          <CartesianGrid strokeDasharray="0" stroke="#F5F5F5" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={fmtXTick}
            tick={{ fontSize: 11, fill: '#BBBBBB' }}
            interval={tickInterval}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<LivePerfTooltip />} />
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
    </div>
  )
}

// ─── Since I Saved This content ────────────────────────────────────────────────

function SinceSavedContent({ livePerf }) {
  if (!livePerf || livePerf.loading) {
    return (
      <div className="space-y-4">
        <p className="text-[12px] text-center text-[#999999] font-medium py-1">Loading live performance…</p>
        <div className="grid grid-cols-3 gap-3">
          <SkeletonBlock className="h-24" />
          <SkeletonBlock className="h-24" />
          <SkeletonBlock className="h-24" />
        </div>
        <SkeletonBlock className="h-72" />
        <div className="grid grid-cols-2 gap-3">
          <SkeletonBlock className="h-16" />
          <SkeletonBlock className="h-16" />
        </div>
      </div>
    )
  }

  if (livePerf.error === 'not_enough_data') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[360px] text-center px-6">
        <div className="w-14 h-14 rounded-2xl bg-[#F0FAF5] flex items-center justify-center mb-5">
          <ChartIllustration />
        </div>
        <h3 className="text-[16px] font-semibold text-[#111111] mb-2">
          Check back tomorrow for your first results
        </h3>
        <p className="text-[14px] text-[#999999] max-w-xs leading-relaxed">
          We started tracking from the day you saved this portfolio. Performance data will appear once markets close.
        </p>
      </div>
    )
  }

  if (livePerf.error) {
    return (
      <div className="bg-[#FFF5F5] border border-[#FED7D7] rounded-xl p-4 text-[14px] text-[#E53E3E] leading-relaxed">
        Unable to load live performance data. Please try again later.
      </div>
    )
  }

  const { total_return, days_tracked, current_value, chart_data, best_day, worst_day } = livePerf.data
  const finalValue = current_value ?? Math.round(100000 * (1 + total_return / 100))

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="grid grid-cols-3 gap-3">
        <SummaryCard
          label="Return since saving"
          value={formatPercent(total_return)}
          valueClass={getReturnColor(total_return)}
        />
        <SummaryCard
          label="Days tracked"
          value={String(days_tracked)}
          sub="trading days"
          valueClass="text-[#111111]"
        />
        <SummaryCard
          label="₹1,00,000 is now"
          value={formatCurrency(finalValue)}
          valueClass={getReturnColor(total_return)}
        />
      </div>

      {chart_data?.length > 0 && <LivePerfChart chartData={chart_data} />}

      <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 py-4">
        <div className="grid grid-cols-2 divide-x divide-[#F0F0F0]">
          <div className="text-center pr-6">
            <p className="text-[22px] font-bold tabular-nums text-[#37B67F]">{formatPercent(best_day ?? 0)}</p>
            <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mt-1">Best Day Since Saving</p>
          </div>
          <div className="text-center pl-6">
            <p className="text-[22px] font-bold tabular-nums text-[#E53E3E]">{formatPercent(worst_day ?? 0)}</p>
            <p className="text-[10px] font-semibold text-[#999999] uppercase tracking-widest mt-1">Worst Day Since Saving</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Allocation donut ──────────────────────────────────────────────────────────

function AllocationDonut({ stocks }) {
  const data = stocks.map((s) => ({ name: s.symbol, value: s.weight }))
  const count = stocks.length
  return (
    <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-6 py-5">
      <h3 className="text-[16px] font-semibold text-[#111111] mb-5">Portfolio Allocation</h3>
      <div className="flex flex-col items-center">
        <PieChart width={200} height={200}>
          <Pie
            data={data}
            cx={100}
            cy={100}
            innerRadius={58}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
            ))}
            <Label
              content={({ viewBox }) => {
                const { cx, cy } = viewBox
                return (
                  <g>
                    <text
                      x={cx}
                      y={cy - 8}
                      textAnchor="middle"
                      fill="#111111"
                      fontSize="22"
                      fontWeight="700"
                      fontFamily="Inter, ui-sans-serif, sans-serif"
                    >
                      {count}
                    </text>
                    <text
                      x={cx}
                      y={cy + 12}
                      textAnchor="middle"
                      fill="#999999"
                      fontSize="11"
                      fontFamily="Inter, ui-sans-serif, sans-serif"
                    >
                      {count === 1 ? 'stock' : 'stocks'}
                    </text>
                  </g>
                )
              }}
            />
          </Pie>
          <Tooltip
            formatter={(v, name) => [`${v}%`, name]}
            contentStyle={{
              fontSize: 12,
              borderRadius: 10,
              border: '1px solid #F0F0F0',
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            }}
          />
        </PieChart>

        <div className="flex flex-wrap gap-x-3 gap-y-2 justify-center mt-2">
          {stocks.map((s, i) => (
            <div
              key={s.symbol}
              className="flex items-center gap-1.5 bg-[#F8F8F8] px-2.5 py-1 rounded-full text-[12px]"
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
              />
              <span className="font-semibold text-[#111111]">{s.symbol}</span>
              <span className="text-[#999999]">{s.weight}%</span>
            </div>
          ))}
        </div>
      </div>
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

// ─── Empty results state ───────────────────────────────────────────────────────

function EmptyResults() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[420px] text-center px-6">
      <div className="mb-6">
        <ChartIllustration />
      </div>
      <h3 className="text-[18px] font-semibold text-[#111111] mb-2">
        Your analysis will appear here
      </h3>
      <p className="text-[14px] text-[#999999] max-w-xs leading-relaxed">
        Add at least one stock, set weights to 100%, and click Analyse
      </p>
    </div>
  )
}

// ─── Toast notification ────────────────────────────────────────────────────────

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

// ─── Allocation bar ─────────────────────────────────────────────────────────────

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
    if (!query.trim()) {
      setResults([])
      setOpen(false)
      return
    }
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await searchStocks(query.trim())
        const list = Array.isArray(res.data) ? res.data : []
        setResults(list)
        setOpen(list.length > 0)
      } catch {
        setResults([])
        setOpen(false)
      } finally {
        setSearching(false)
      }
    }, 400)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    function onClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function handleSelect(stock) {
    if (!addedSymbols.has(stock.symbol)) {
      onAdd(stock)
    }
    setQuery('')
    setResults([])
    setOpen(false)
  }

  function getDisplayName(stock) {
    return stock.company_name || stock.name || stock.companyName || stock.symbol
  }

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

// ─── Individual stock card with weight slider ──────────────────────────────────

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
          <XIcon className="w-3 h-3" />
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

// ─── Main component ────────────────────────────────────────────────────────────

export default function PortfolioLab() {
  const { user } = useAuth()
  const location = useLocation()

  // Builder state
  const [portfolioName, setPortfolioName] = useState('')
  const [stocks, setStocks] = useState([])
  const [period, setPeriod] = useState('5Y')

  // Analysis state
  const [results, setResults] = useState(null)
  const [analysing, setAnalysing] = useState(false)
  const [analysisError, setAnalysisError] = useState(null)
  const [analysisPeriod, setAnalysisPeriod] = useState('5Y')
  const [loadingPhase, setLoadingPhase] = useState(0)
  const phaseTimerRef = useRef(null)

  // Save state
  const [saveStatus, setSaveStatus] = useState('idle') // idle | saving | saved
  const [saveBanner, setSaveBanner] = useState(false)
  const [savedPortfolioMeta, setSavedPortfolioMeta] = useState(null)

  // Live performance (Since I Saved This tab)
  const [activeTab, setActiveTab] = useState('historical')
  const [livePerf, setLivePerf] = useState(null)

  // Preload state
  const [preloadBanner, setPreloadBanner] = useState(false)
  const [shouldAutoAnalyse, setShouldAutoAnalyse] = useState(false)

  // Header link
  const [portfolioCount, setPortfolioCount] = useState(null)

  // Toast
  const [toast, setToast] = useState({ visible: false, message: '' })

  const resultsRef = useRef(null)
  const analyseRef = useRef(null)

  // Derived
  const totalWeight = stocks.reduce((sum, s) => sum + s.weight, 0)
  const weightsValid = stocks.length > 0 && totalWeight === 100
  const addedSymbols = new Set(stocks.map((s) => s.symbol))

  // ── Fetch portfolio count for header link ─────────────────────────────────
  useEffect(() => {
    if (!user) return
    supabase
      .from('portfolios')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .then(({ count }) => setPortfolioCount(count ?? 0))
  }, [user])

  // ── Preload portfolio from navigation state (My Portfolios → Analyse) ─────
  useEffect(() => {
    const preloaded = location.state?.preloadedPortfolio
    if (!preloaded?.stocks?.length) return

    setPortfolioName(preloaded.name || '')
    setStocks(
      preloaded.stocks.map((s) => ({
        symbol: s.symbol,
        company_name: s.company_name,
        weight: Number(s.weight_percent),
      }))
    )
    setPreloadBanner(true)
    setShouldAutoAnalyse(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Auto-analyse once preloaded stocks are in state and weights are valid ──
  useEffect(() => {
    if (!shouldAutoAnalyse || stocks.length === 0) return
    const total = stocks.reduce((sum, s) => sum + s.weight, 0)
    if (total !== 100) return

    const timer = setTimeout(() => {
      setShouldAutoAnalyse(false)
      analyseRef.current?.()
    }, 500)
    return () => clearTimeout(timer)
  }, [shouldAutoAnalyse, stocks])

  function showToast(message) {
    setToast({ visible: true, message })
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500)
  }

  function addStock(stock) {
    setStocks((prev) => [
      ...prev,
      {
        symbol: stock.symbol,
        company_name: stock.company_name || stock.name || stock.symbol,
        weight: 0,
      },
    ])
  }

  function updateWeight(symbol, weight) {
    setStocks((prev) =>
      prev.map((s) => (s.symbol === symbol ? { ...s, weight } : s))
    )
  }

  function removeStock(symbol) {
    setStocks((prev) => prev.filter((s) => s.symbol !== symbol))
  }

  async function analysePortfolio() {
    if (!weightsValid) return
    setAnalysing(true)
    setAnalysisError(null)
    setResults(null)
    setActiveTab('historical')
    setLoadingPhase(0)
    clearTimeout(phaseTimerRef.current)
    phaseTimerRef.current = setTimeout(() => setLoadingPhase(1), 2500)

    try {
      const requestBody = {
        stocks: stocks.map((s) => ({ symbol: s.symbol, weight: Number(s.weight) })),
        period: period.toLowerCase(),
      }
      console.log('Portfolio analysis request body:', JSON.stringify(requestBody, null, 2))

      const res = await getPortfolioPerformance(requestBody.stocks, requestBody.period)
      console.log('API Response:', res.data)
      const data = Array.isArray(res.data) ? res.data[0] : res.data
      setResults(data)
      setAnalysisPeriod(period)

      if (window.innerWidth < 1024 && resultsRef.current) {
        setTimeout(() => {
          resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 150)
      }
    } catch (err) {
      const raw = err?.response?.data?.detail ?? err?.response?.data?.message ?? err?.response?.data?.error
      let serverMsg = ''
      if (typeof raw === 'string') {
        serverMsg = raw
      } else if (Array.isArray(raw)) {
        serverMsg = raw.map((e) => e?.msg || JSON.stringify(e)).join(', ')
      } else if (raw && typeof raw === 'object') {
        serverMsg = JSON.stringify(raw)
      }

      if (!err?.response || err?.code === 'ERR_NETWORK') {
        setAnalysisError(
          'Could not reach the server. Make sure the backend is running at localhost:8000.'
        )
      } else if (err?.response?.status === 422) {
        setAnalysisError(
          serverMsg || 'One or more stocks could not be found. Check the symbols and try again.'
        )
      } else if (serverMsg) {
        setAnalysisError(serverMsg)
      } else {
        setAnalysisError(
          'Something went wrong. Please check your selections and try again.'
        )
      }
    } finally {
      clearTimeout(phaseTimerRef.current)
      setAnalysing(false)
    }
  }

  analyseRef.current = analysePortfolio

  async function savePortfolio() {
    if (!user) {
      showToast('Please sign in to save portfolios')
      return
    }
    if (stocks.length === 0) return

    setSaveStatus('saving')
    setSaveBanner(false)
    try {
      const name = portfolioName.trim() || 'My Portfolio'

      const { data: existing } = await supabase
        .from('portfolios')
        .select('id, created_at')
        .eq('user_id', user.id)
        .eq('name', name)
        .maybeSingle()

      let portfolioId
      let portfolioCreatedAt
      if (existing) {
        portfolioId = existing.id
        portfolioCreatedAt = existing.created_at
        await supabase.from('portfolio_stocks').delete().eq('portfolio_id', portfolioId)
      } else {
        const { data: newPort, error: pErr } = await supabase
          .from('portfolios')
          .insert({ user_id: user.id, name })
          .select()
          .single()
        if (pErr) throw pErr
        portfolioId = newPort.id
        portfolioCreatedAt = newPort.created_at
      }

      const rows = stocks.map((s) => ({
        portfolio_id: portfolioId,
        symbol: s.symbol,
        company_name: s.company_name,
        weight_percent: s.weight,
      }))
      const { error: sErr } = await supabase.from('portfolio_stocks').insert(rows)
      if (sErr) throw sErr

      setSavedPortfolioMeta({ id: portfolioId, created_at: portfolioCreatedAt })
      setLivePerf(null)
      setSaveStatus('saved')
      setSaveBanner(true)
      setPortfolioCount((c) => (c === 0 ? 1 : c))
      setTimeout(() => {
        setSaveStatus('idle')
        setSaveBanner(false)
      }, 5000)
    } catch {
      setSaveStatus('idle')
      showToast('Failed to save. Please try again.')
    }
  }

  async function fetchLivePerf() {
    if (!savedPortfolioMeta) return
    setLivePerf({ loading: true, data: null, error: null })
    try {
      const res = await getLivePerformance(
        stocks.map((s) => ({ symbol: s.symbol, weight: Number(s.weight) })),
        savedPortfolioMeta.created_at,
      )
      const d = res.data
      if (d?.error === 'not_enough_data') {
        setLivePerf({ loading: false, data: null, error: 'not_enough_data' })
      } else {
        setLivePerf({ loading: false, data: d, error: null })
      }
    } catch {
      setLivePerf({ loading: false, data: null, error: 'unavailable' })
    }
  }

  function handleTabSwitch(tab) {
    setActiveTab(tab)
    if (tab === 'since_saved' && savedPortfolioMeta && !livePerf) {
      fetchLivePerf()
    }
  }

  // ── Results panel ────────────────────────────────────────────────────────

  function renderResults() {
    if (analysing) return <ResultsSkeleton phase={loadingPhase} />
    if (analysisError) return <ErrorBanner message={analysisError} />
    if (!results) return <EmptyResults />

    const m = results.metrics ?? {}
    const totalReturn = m.total_return_percent ?? 0
    const vsNifty = m.vs_nifty ?? 0
    const cagr = m.cagr ?? 0
    const finalValue = m.investment_of_100000 ?? Math.round(100000 * (1 + totalReturn / 100))
    const maxDrawdown = m.max_drawdown ?? 0
    const bestDay = m.best_day?.return_percent ?? m.best_day ?? 0
    const worstDay = m.worst_day?.return_percent ?? m.worst_day ?? 0
    const history = results.chart_data ?? []

    const historicalContent = (
      <div className="space-y-4 animate-fade-in">
        {/* Hero metric — Total Return */}
        <HeroMetricCard
          label="TOTAL RETURN"
          value={formatPercent(totalReturn)}
          sub={`over ${PERIOD_LABELS[analysisPeriod] ?? analysisPeriod}`}
          positive={totalReturn >= 0}
        />

        {/* Three metric cards */}
        <div className="grid grid-cols-3 gap-3">
          <SmallMetricCard
            label="VS NIFTY 50"
            value={formatPercent(Math.abs(vsNifty))}
            arrow={vsNifty >= 0 ? '↑' : '↓'}
            sub={vsNifty >= 0 ? 'outperformed' : 'underperformed'}
            positive={vsNifty >= 0}
          />
          <SmallMetricCard
            label="ANNUAL GROWTH"
            value={formatPercent(cagr)}
            sub="compounded yearly"
            positive={cagr >= 0}
          />
          <SmallMetricCard
            label="₹1,00,000 INVESTED"
            value={formatCurrency(finalValue)}
            sub="today's value"
            positive={null}
          />
        </div>

        {history.length > 0 && <PerformanceChart history={history} period={analysisPeriod} />}
        <RiskMetrics maxDrawdown={maxDrawdown} bestDay={bestDay} worstDay={worstDay} />
        <AllocationDonut stocks={stocks} />
      </div>
    )

    return (
      <div className="space-y-4">
        {/* Tab bar */}
        <div className="flex gap-1 p-1 bg-[#F5F5F5] rounded-full">
          <button
            onClick={() => handleTabSwitch('historical')}
            className={`flex-1 py-2 text-[14px] font-medium rounded-full transition-all duration-150 ${
              activeTab === 'historical'
                ? 'bg-white shadow-sm text-[#111111] font-semibold'
                : 'text-[#666666] hover:text-[#111111]'
            }`}
          >
            Historical Analysis
          </button>
          {savedPortfolioMeta ? (
            <button
              onClick={() => handleTabSwitch('since_saved')}
              className={`flex-1 py-2 text-[14px] font-medium rounded-full transition-all duration-150 ${
                activeTab === 'since_saved'
                  ? 'bg-white shadow-sm text-[#111111] font-semibold'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              Since I Saved This
            </button>
          ) : (
            <div className="flex-1 relative group">
              <button
                disabled
                className="w-full py-2 text-[14px] font-medium rounded-full text-[#BBBBBB] cursor-not-allowed"
              >
                Since I Saved This
              </button>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-[#111111] text-white text-[12px] rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-10">
                Save this portfolio first
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#111111]" />
              </div>
            </div>
          )}
        </div>

        {activeTab === 'historical' ? historicalContent : <SinceSavedContent livePerf={livePerf} />}
      </div>
    )
  }

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="pt-16 bg-[#FAFAFA] min-h-screen">
      <div className="max-w-content mx-auto px-6 lg:px-12 py-10">

        {/* Page header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-[32px] font-bold text-[#111111] tracking-tight leading-tight">
              Portfolio Lab
            </h1>
            <p className="text-[16px] text-[#666666] mt-1.5">
              Build a portfolio with real NSE stocks and see how it would have performed.
            </p>
          </div>
          {user && portfolioCount > 0 && (
            <Link
              to="/my-portfolios"
              className="text-[14px] font-semibold text-[#37B67F] hover:text-[#2EA370] transition-colors duration-150 flex-shrink-0 mt-1"
            >
              My Portfolios →
            </Link>
          )}
        </div>

        {/* Preload info banner */}
        {preloadBanner && (
          <div className="mb-5 flex items-center justify-between gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-[14px] text-blue-700">
            <span>
              Portfolio loaded — click <strong>Analyse Portfolio →</strong> to see performance.
            </span>
            <button
              onClick={() => setPreloadBanner(false)}
              className="text-blue-400 hover:text-blue-600 flex-shrink-0 transition-all duration-150"
              aria-label="Dismiss"
            >
              <XIcon />
            </button>
          </div>
        )}

        {/* Save success banner */}
        {saveBanner && (
          <div className="mb-5 flex items-center justify-between gap-3 bg-[#F0FAF5] border border-[#BBE9D5] rounded-xl px-4 py-3 text-[14px] text-[#2EA370]">
            <span>
              Portfolio saved to{' '}
              <Link to="/my-portfolios" className="font-semibold underline hover:text-[#37B67F] transition-colors duration-150">
                My Portfolios →
              </Link>
            </span>
            <button
              onClick={() => setSaveBanner(false)}
              className="text-[#37B67F]/50 hover:text-[#37B67F] flex-shrink-0 transition-all duration-150"
              aria-label="Dismiss"
            >
              <XIcon />
            </button>
          </div>
        )}

        {/* Two-column grid: 2/5 builder + 3/5 results */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

          {/* ── Left column: Builder ──────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">

            {/* 1. Portfolio name */}
            <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-5 py-4">
              <div className="flex items-center justify-between mb-2">
                <SectionLabel>Portfolio Name</SectionLabel>
                <span className="text-[11px] text-[#BBBBBB] font-medium tabular-nums">
                  {portfolioName.length}/50
                </span>
              </div>
              <input
                id="portfolio-name"
                type="text"
                placeholder="e.g. My Nifty Top 10"
                value={portfolioName}
                maxLength={50}
                onChange={(e) => setPortfolioName(e.target.value)}
                className="w-full bg-white border border-[#EBEBEB] rounded-xl px-4 py-3 text-[15px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-[#FAFFFE] transition-all duration-150"
              />
            </div>

            {/* 2. Stock search */}
            <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-5 py-4">
              <SectionLabel>Add Stocks</SectionLabel>
              <StockSearch addedSymbols={addedSymbols} onAdd={addStock} />
            </div>

            {/* 3. Stock cards + allocation bar */}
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

            {/* 4. Period selector */}
            <div className="bg-white rounded-2xl shadow-card border border-[#EBEBEB] px-5 py-4">
              <SectionLabel>Analyse Period</SectionLabel>
              <div className="flex gap-1 p-1 bg-[#F5F5F5] rounded-full">
                {PERIODS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`flex-1 py-2 text-[14px] font-medium rounded-full transition-all duration-150 ${
                      period === p
                        ? 'bg-white shadow-sm text-[#111111] font-semibold'
                        : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Action buttons */}
            <div className="space-y-2">
              <button
                disabled={!weightsValid || analysing}
                onClick={analysePortfolio}
                className={`w-full h-[52px] rounded-xl text-[15px] font-semibold flex items-center justify-center gap-2 transition-all duration-150 ${
                  !weightsValid || analysing
                    ? 'bg-[#F0F0F0] text-[#999999] cursor-not-allowed'
                    : 'bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white shadow-sm hover:shadow-md active:scale-[0.98]'
                }`}
              >
                {analysing ? (
                  <>
                    Analysing<LoadingDots />
                  </>
                ) : (
                  'Analyse Portfolio →'
                )}
              </button>

              {user && (
                <button
                  disabled={stocks.length === 0 || saveStatus === 'saving'}
                  onClick={savePortfolio}
                  className={`w-full h-[44px] rounded-xl text-[15px] font-semibold flex items-center justify-center gap-2 border transition-all duration-150 ${
                    stocks.length === 0 || saveStatus === 'saving'
                      ? 'bg-white border-[#EBEBEB] text-[#BBBBBB] cursor-not-allowed'
                      : saveStatus === 'saved'
                      ? 'bg-[#F0FAF5] border-[#BBE9D5] text-[#2EA370]'
                      : 'bg-white border-[#D4D4D4] text-[#111111] hover:bg-[#F8F8F8] hover:border-[#999999] active:scale-[0.98]'
                  }`}
                >
                  {saveStatus === 'saving' && <LoadingDots />}
                  {saveStatus === 'saved'
                    ? '✓ Saved!'
                    : saveStatus === 'saving'
                    ? 'Saving…'
                    : 'Save Portfolio'}
                </button>
              )}
            </div>
          </div>

          {/* ── Right column: Results ──────────────────────────────────── */}
          <div ref={resultsRef} className="lg:col-span-3 scroll-mt-20">
            {renderResults()}
          </div>
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}
