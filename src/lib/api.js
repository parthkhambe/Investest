import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach Supabase auth token to every request when available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ─── Stock endpoints ──────────────────────────────────────────────────────────

/** Search NSE stocks by name or ticker — GET /stocks/search?q={query} */
export function searchStocks(query) {
  return api.get(`/stocks/search?q=${encodeURIComponent(query)}`)
}

/** Get detailed info for a single stock — GET /stocks/{symbol} */
export function getStockInfo(symbol) {
  return api.get(`/stocks/${encodeURIComponent(symbol)}`)
}

/** Get historical price series for a stock — GET /stocks/{symbol}/history?period={period} */
export function getPortfolioHistory(symbol, period) {
  return api.get(`/stocks/${encodeURIComponent(symbol)}/history?period=${period}`)
}

// ─── Portfolio endpoints ──────────────────────────────────────────────────────

/**
 * Analyse a portfolio's historical performance.
 *
 * POST /portfolios/performance
 * Body: { stocks: [{ symbol, weight }], period: '1Y' | '3Y' | '5Y' | '10Y' }
 *
 * Expected response:
 * {
 *   total_return: number,   // e.g. 87.4
 *   vs_nifty: number,       // e.g. 25.3 (positive = outperformed)
 *   cagr: number,           // e.g. 13.2
 *   final_value: number,    // e.g. 187400 (starting from 100000)
 *   max_drawdown: number,   // e.g. -28.4
 *   best_day: number,       // e.g. 8.2
 *   worst_day: number,      // e.g. -12.4
 *   history: [{ date, portfolio, nifty }]
 * }
 */
export function getPortfolioPerformance(stocks, period) {
  return api.post('/portfolios/performance', { stocks, period })
}

/**
 * Run a crash simulation for a portfolio.
 *
 * POST /portfolios/crash
 * Body: { stocks: [{ symbol, weight }], crash: 'covid_2020' | 'financial_2008' | 'correction_2022' | 'correction_2015' }
 *
 * Expected response:
 * {
 *   held_gain: number,           // e.g. 24.5  — return if held through crash
 *   panic_sold_loss: number,     // e.g. -38.0 — loss if sold at the bottom
 *   max_drawdown: number,        // e.g. -34.2
 *   days_to_bottom: number,
 *   days_to_recover: number,
 *   lesson: string,
 *   crash_start_date: string,    // ISO date
 *   bottom_date: string,         // ISO date
 *   recovery_date: string|null,
 *   chart_data: [{ date, portfolio, nifty }],
 *   nifty_max_drawdown: number,
 *   nifty_final_return: number,
 * }
 */
export function runCrashTest(stocks, crash) {
  return api.post('/portfolios/crash', { stocks, crash })
}

/**
 * Fetch live performance for a portfolio since a given date.
 *
 * POST /portfolios/live-performance
 * Body: { stocks: [{ symbol, weight }], from_date: 'YYYY-MM-DD' }
 *
 * Expected response:
 * {
 *   total_return: number,     // e.g. 12.5
 *   days_tracked: number,     // e.g. 45
 *   current_value: number,    // e.g. 112500 (starting from 100000)
 *   chart_data: [{ date, portfolio }]
 * }
 * Or: { error: 'not_enough_data' }
 */
export function getLivePerformance(stocks, fromDate) {
  return api.post('/portfolios/live-performance', { stocks, from_date: fromDate })
}

export default api
