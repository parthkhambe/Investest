import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/layout/AuthLayout'

// ─── Error helpers ─────────────────────────────────────────────────────────────

function friendlyError(message) {
  if (!message) return 'Something went wrong. Please try again.'
  const m = message.toLowerCase()
  if (m.includes('user already registered') || m.includes('already been registered'))
    return 'An account with this email already exists. Try signing in instead.'
  if (m.includes('password should be'))
    return 'Password must be at least 6 characters long.'
  if (m.includes('invalid email'))
    return 'Please enter a valid email address.'
  if (m.includes('too many requests'))
    return 'Too many attempts. Please wait a minute and try again.'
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

// ─── Success state ─────────────────────────────────────────────────────────────

function SuccessState() {
  return (
    <div className="text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#F0FAF5] flex items-center justify-center mx-auto mb-5">
        <svg className="w-8 h-8 text-[#37B67F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>
      <h2 className="text-[24px] font-bold text-[#111111] mb-2">Check your email</h2>
      <p className="text-[15px] text-[#666666] leading-relaxed max-w-xs mx-auto mb-6">
        We've sent a confirmation link to your inbox. Click it to activate your account, then come back and sign in.
      </p>
      <Link
        to="/login"
        className="text-[15px] font-semibold text-[#37B67F] hover:text-[#2EA370] transition-colors duration-150"
      >
        ← Back to Sign In
      </Link>
    </div>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function Signup() {
  const { signUp } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  function clearFieldError(field) {
    setFieldErrors((p) => ({ ...p, [field]: '' }))
  }

  function validate() {
    const errs = {}
    if (!fullName.trim()) errs.fullName = 'Full name is required.'
    if (!email.trim()) errs.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Please enter a valid email.'
    if (!password) errs.password = 'Password is required.'
    else if (password.length < 6) errs.password = 'Password must be at least 6 characters.'
    if (password && confirmPassword && password !== confirmPassword)
      errs.confirmPassword = 'Passwords do not match.'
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
      await signUp(email.trim(), password, fullName.trim())
      setSuccess(true)
    } catch (err) {
      const msg = friendlyError(err.message)
      const m = (err.message || '').toLowerCase()
      if (m.includes('already registered') || m.includes('already been registered')) {
        setFieldErrors({ email: msg })
      } else {
        setGeneralError(msg)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      {success ? (
        <SuccessState />
      ) : (
        <>
          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-[28px] font-bold text-[#111111] tracking-tight leading-tight mb-1.5">
              Create your account
            </h1>
            <p className="text-[15px] text-[#666666]">Start learning to invest the smart way</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            {/* Full name */}
            <div>
              <label className="block text-[13px] font-semibold text-[#111111] mb-1.5" htmlFor="fullName">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                placeholder="Priya Sharma"
                value={fullName}
                onChange={(e) => { setFullName(e.target.value); clearFieldError('fullName') }}
                className="w-full bg-white border border-[#EBEBEB] rounded-xl px-4 py-3 text-[15px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-[#FAFFFE] transition-all duration-150"
                style={fieldErrors.fullName ? { borderLeftWidth: '3px', borderLeftColor: '#E53E3E' } : undefined}
              />
              {fieldErrors.fullName && (
                <p className="text-[12px] text-[#E53E3E] mt-1.5">{fieldErrors.fullName}</p>
              )}
            </div>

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
                onChange={(e) => { setEmail(e.target.value); clearFieldError('email') }}
                className="w-full bg-white border border-[#EBEBEB] rounded-xl px-4 py-3 text-[15px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-[#FAFFFE] transition-all duration-150"
                style={fieldErrors.email ? { borderLeftWidth: '3px', borderLeftColor: '#E53E3E' } : undefined}
              />
              {fieldErrors.email && (
                <p className="text-[12px] text-[#E53E3E] mt-1.5">{fieldErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-[13px] font-semibold text-[#111111] mb-1.5" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearFieldError('password') }}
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

            {/* Confirm password */}
            <div>
              <label className="block text-[13px] font-semibold text-[#111111] mb-1.5" htmlFor="confirmPassword">
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); clearFieldError('confirmPassword') }}
                  className="w-full bg-white border border-[#EBEBEB] rounded-xl px-4 py-3 pr-11 text-[15px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-[#FAFFFE] transition-all duration-150"
                  style={fieldErrors.confirmPassword ? { borderLeftWidth: '3px', borderLeftColor: '#E53E3E' } : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#BBBBBB] hover:text-[#666666] transition-colors duration-150"
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon open={showConfirm} />
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="text-[12px] text-[#E53E3E] mt-1.5">{fieldErrors.confirmPassword}</p>
              )}
            </div>

            {/* General error */}
            {generalError && (
              <div className="bg-[#FFF5F5] border border-[#FED7D7] rounded-xl px-4 py-3 text-[14px] text-[#E53E3E]">
                {generalError}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-[52px] rounded-xl text-[15px] font-semibold bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-150 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center mt-2"
            >
              {submitting ? <>Creating account<LoadingDots /></> : 'Create Account →'}
            </button>

            <p className="text-[12px] text-center text-[#BBBBBB]">
              By signing up you agree to our{' '}
              <a href="#" className="text-[#37B67F] hover:underline">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="text-[#37B67F] hover:underline">Privacy Policy</a>
            </p>
          </form>

          {/* Divider + sign in link */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#F0F0F0]" />
            <span className="text-[12px] text-[#BBBBBB] font-medium">already have an account?</span>
            <div className="flex-1 h-px bg-[#F0F0F0]" />
          </div>

          <Link
            to="/login"
            className="w-full h-[44px] rounded-xl border border-[#D4D4D4] text-[15px] font-semibold text-[#111111] hover:bg-[#F8F8F8] hover:border-[#999999] transition-all duration-150 flex items-center justify-center"
          >
            Sign in
          </Link>
        </>
      )}
    </AuthLayout>
  )
}
