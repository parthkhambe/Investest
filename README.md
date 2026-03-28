# InvestTest

A financial learning platform for young Indian investors. Build portfolios, test strategies, and survive market crashes — all with real Indian stock data, zero real money.

## Tech Stack

- **React 18** + **Vite** — fast dev server and build tool
- **Tailwind CSS** — utility-first styling with custom InvestTest design tokens
- **React Router v6** — client-side routing
- **Recharts** — charting library (wired up in module pages)
- **Axios** — HTTP client (base URL configured to `http://localhost:8000`)
- **Supabase** — auth and database (client configured via env vars)

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in your keys (optional for local exploration)
cp .env.example .env

# 3. Start the dev server
npm run dev
```

The app will be available at **http://localhost:5173**

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:8000
```

## Routes

| Path                | Page              |
|---------------------|-------------------|
| `/`                 | Home / Landing    |
| `/portfolio-lab`    | Portfolio Lab     |
| `/strategy-builder` | Strategy Builder  |
| `/crash-simulator`  | Crash Simulator   |
| `/login`            | Sign In           |
| `/signup`           | Create Account    |
| `*`                 | 404 Not Found     |

## Project Structure

```
src/
  components/
    ui/           — Button, Card, Badge, LoadingSpinner, EmptyState
    layout/       — Navbar, PageWrapper
  pages/          — one file per route
  lib/
    supabase.js   — Supabase client
    api.js        — Axios instance (base URL: localhost:8000)
    utils.js      — formatCurrency, formatPercent, formatDate, getReturnColor
  App.jsx         — router setup
  main.jsx        — entry point
  index.css       — Tailwind + Inter font
```

## Design System

Custom Tailwind tokens:

| Token           | Hex       | Use                                   |
|-----------------|-----------|---------------------------------------|
| `primary`       | `#37B67F` | Primary buttons, positive returns     |
| `primary-light` | `#9FE870` | Hover states, accents                 |
| `primary-dark`  | `#163300` | Text on green backgrounds             |
| `danger`        | `#F94A4A` | Negative returns, errors              |
| `warning`       | `#F5A623` | Caution states                        |
| `surface`       | `#FFFFFF` | Card backgrounds                      |
| `gray-50`       | `#F5F5F5` | Page background                       |

Font: **Inter** (loaded from Google Fonts)

## Scripts

```bash
npm run dev      # start dev server
npm run build    # production build
npm run preview  # preview production build locally
npm run lint     # lint with ESLint
```

## Disclaimer

Data sourced from Yahoo Finance. For educational purposes only. Not financial advice.
