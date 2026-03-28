import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/layout/AuthLayout'

// ─── Error helpers ─────────────────────────────────────────────────────────────

function friendlyError(message) {
  if (!message) return 'Something went wrong. Please try again.'
  const m = message.toLowerCase()
  if (m.includes('too many requests'))
    return 'Too many attempts. Please wait a minute and try again.'
  if (m.includes('invalid email') || m.includes('unable to validate'))
    return 'Please enter a valid email address.'
  return message
}

// ─── Icons ─────────────────────────────────────────────────────────────────────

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

function SuccessState({ email }) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#F0FAF5] flex items-center justify-center mx-auto mb-5">
        <svg className="w-8 h-8 text-[#37B67F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>
      <h2 className="text-[24px] font-bold text-[#111111] mb-2">Check your email</h2>
      <p className="text-[15px] text-[#666666] leading-relaxed max-w-xs mx-auto mb-6">
        We sent a password reset link to <span className="font-semibold text-[#111111]">{email}</span>. Check your inbox and follow the instructions.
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

export default function ForgotPassword() {
  const { resetPassword } = useAuth()

  const [email, setEmail] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  function validate() {
    const errs = {}
    if (!email.trim()) errs.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Please enter a valid email.'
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
      await resetPassword(email.trim())
      setSuccess(true)
    } catch (err) {
      const msg = friendlyError(err.message)
      setGeneralError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      {success ? (
        <SuccessState email={email} />
      ) : (
        <>
          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-[28px] font-bold text-[#111111] tracking-tight leading-tight mb-1.5">
              Reset your password
            </h1>
            <p className="text-[15px] text-[#666666]">
              Enter your email and we'll send you a reset link
            </p>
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
                onChange={(e) => { setEmail(e.target.value); setFieldErrors({}) }}
                className="w-full bg-white border border-[#EBEBEB] rounded-xl px-4 py-3 text-[15px] text-[#111111] placeholder-[#BBBBBB] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-[#FAFFFE] transition-all duration-150"
                style={fieldErrors.email ? { borderLeftWidth: '3px', borderLeftColor: '#E53E3E' } : undefined}
              />
              {fieldErrors.email && (
                <p className="text-[12px] text-[#E53E3E] mt-1.5">{fieldErrors.email}</p>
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
              {submitting ? <>Sending reset link<LoadingDots /></> : 'Send Reset Link →'}
            </button>
          </form>

          {/* Back to login */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#F0F0F0]" />
            <span className="text-[12px] text-[#BBBBBB] font-medium">remembered it?</span>
            <div className="flex-1 h-px bg-[#F0F0F0]" />
          </div>

          <Link
            to="/login"
            className="w-full h-[44px] rounded-xl border border-[#D4D4D4] text-[15px] font-semibold text-[#111111] hover:bg-[#F8F8F8] hover:border-[#999999] transition-all duration-150 flex items-center justify-center"
          >
            Back to Sign In
          </Link>
        </>
      )}
    </AuthLayout>
  )
}
