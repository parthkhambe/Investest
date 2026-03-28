import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/layout/AuthLayout'

// ─── Error helpers ─────────────────────────────────────────────────────────────

function friendlyError(message) {
  if (!message) return 'Something went wrong. Please try again.'
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials') || m.includes('invalid credentials'))
    return 'Incorrect email or password. Please try again.'
  if (m.includes('email not confirmed'))
    return 'Please confirm your email address before signing in.'
  if (m.includes('too many requests'))
    return 'Too many attempts. Please wait a minute and try again.'
  if (m.includes('user not found'))
    return 'No account found with that email. Try signing up instead.'
  return message
}

// ─── Icons ─────────────────────────────────────────────────────────────────────

function EyeIcon({ open }) {
  return open ? (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.477 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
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

// ─── Component ─────────────────────────────────────────────────────────────────

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const from = location.state?.from?.pathname || '/portfolio-lab'

  function validate() {
    const errs = {}
    if (!email.trim()) errs.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Please enter a valid email.'
    if (!password) errs.password = 'Password is required.'
    else if (password.length < 6) errs.password = 'Password must be at least 6 characters.'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFieldErrors({})
    setGeneralError('')

    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      return
    }

    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      setSuccess(true)
      setTimeout(() => navigate(from, { replace: true }), 800)
    } catch (err) {
      const msg = friendlyError(err.message)
      const m = (err.message || '').toLowerCase()
      if (m.includes('user not found')) {
        setFieldErrors({ email: msg })
      } else if (m.includes('email not confirmed')) {
        setFieldErrors({ email: msg })
      } else {
        setGeneralError(msg)
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      {/* Heading */}
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-[#111111] tracking-tight leading-tight mb-1.5">
          Welcome back
        </h1>
        <p className="text-[15px] text-[#666666]">Sign in to InvestTest</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div>
          <label className="block text-[13px] font-semibold text-[#111111] mb-1.5" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: '' })) }}
            className="w-full bg-white border border-[#EBEBEB] rounded-xl px-4 py-3 text-[15px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-[#FAFFFE] transition-all duration-150"
            style={fieldErrors.email ? { borderLeftWidth: '3px', borderLeftColor: '#E53E3E' } : undefined}
          />
          {fieldErrors.email && (
            <p className="text-[12px] text-[#E53E3E] mt-1.5">{fieldErrors.email}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-[13px] font-semibold text-[#111111]" htmlFor="password">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-[13px] text-[#37B67F] font-medium hover:text-[#2EA370] transition-colors duration-150"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: '' })) }}
              className="w-full bg-white border border-[#EBEBEB] rounded-xl px-4 py-3 pr-11 text-[15px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-[#FAFFFE] transition-all duration-150"
              style={fieldErrors.password ? { borderLeftWidth: '3px', borderLeftColor: '#E53E3E' } : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#BBBBBB] hover:text-[#666666] transition-colors duration-150"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>
          {fieldErrors.password && (
            <p className="text-[12px] text-[#E53E3E] mt-1.5">{fieldErrors.password}</p>
          )}
        </div>

        {/* General error */}
        {generalError && (
          <div className="bg-[#FFF5F5] border border-[#FED7D7] rounded-xl px-4 py-3 text-[14px] text-[#E53E3E]">
            {generalError}
          </div>
        )}

        {/* Submit */}
        {success ? (
          <div className="w-full h-[52px] rounded-xl text-[15px] font-semibold bg-[#37B67F] text-white flex items-center justify-center gap-2 mt-2 transition-all duration-300">
            <CheckIcon />
            Welcome back
          </div>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-[52px] rounded-xl text-[15px] font-semibold bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-150 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center mt-2"
          >
            {submitting ? <>Signing in<LoadingDots /></> : 'Sign In →'}
          </button>
        )}
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-[#F0F0F0]" />
        <span className="text-[12px] text-[#BBBBBB] font-medium">or</span>
        <div className="flex-1 h-px bg-[#F0F0F0]" />
      </div>

      {/* Create account */}
      <Link
        to="/signup"
        className="w-full h-[44px] rounded-xl border border-[#D4D4D4] text-[15px] font-semibold text-[#111111] hover:bg-[#F8F8F8] hover:border-[#999999] transition-all duration-150 flex items-center justify-center"
      >
        Create account
      </Link>
    </AuthLayout>
  )
}
