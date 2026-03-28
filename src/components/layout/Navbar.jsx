import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const PUBLIC_NAV = [
  { label: 'Home', to: '/' },
  { label: 'Portfolio Lab', to: '/portfolio-lab' },
  { label: 'Crash Simulator', to: '/crash-simulator' },
]

const AUTH_NAV_EXTRA = { label: 'My Portfolios', to: '/my-portfolios' }

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
      <div className="w-9 h-9 rounded-[10px] bg-primary flex items-center justify-center">
        <span className="text-white text-[13px] font-bold tracking-tight">IT</span>
      </div>
      <span className="text-[#111111] font-bold text-[16px]">InvestTest</span>
    </Link>
  )
}

function NavLink({ to, label }) {
  const { pathname } = useLocation()
  const isActive = pathname === to

  return (
    <Link
      to={to}
      className={`relative text-[14px] py-1 transition-colors duration-150 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 ${
        isActive
          ? 'text-[#111111] font-semibold after:w-full'
          : 'text-[#666666] font-medium hover:text-[#111111] after:w-0'
      }`}
    >
      {label}
    </Link>
  )
}

function getInitials(fullName) {
  if (!fullName) return '?'
  return fullName.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
}

function UserSection({ onMobileClose }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const firstName = fullName.split(' ')[0]
  const initials = getInitials(fullName)

  async function handleSignOut() {
    try { await signOut() } catch { /* session expires */ }
    navigate('/')
    onMobileClose?.()
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-[8px] bg-primary/10 flex items-center justify-center flex-shrink-0">
          <span className="text-primary text-xs font-bold">{initials}</span>
        </div>
        <span className="text-[14px] text-[#111111] font-medium hidden lg:block">{firstName}</span>
      </div>
      <button
        onClick={handleSignOut}
        className="text-[14px] text-[#666666] hover:text-[#111111] font-medium transition-colors duration-150"
      >
        Sign out
      </button>
    </div>
  )
}

export default function Navbar() {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navLinks = [
    PUBLIC_NAV[0],
    PUBLIC_NAV[1],
    ...(user ? [AUTH_NAV_EXTRA] : []),
    PUBLIC_NAV[2],
  ]

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#EBEBEB] h-16">
      <div className="max-w-content mx-auto px-6 lg:px-12 h-full flex items-center justify-between">
        {/* Left — Logo + Nav */}
        <div className="flex items-center gap-10">
          <Logo />
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <NavLink key={link.to} {...link} />
            ))}
          </nav>
        </div>

        {/* Right — Auth */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <UserSection />
          ) : (
            <>
              <Link
                to="/login"
                className="text-[14px] text-[#666666] hover:text-[#111111] font-medium transition-colors duration-150"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white font-semibold text-[14px] px-5 py-2 rounded-full shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-150"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-[5px] p-2 rounded-lg hover:bg-gray-50 transition-all duration-150"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          <span className={`block w-5 h-0.5 bg-[#111111] rounded-full transition-all duration-200 ${mobileOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
          <span className={`block w-5 h-0.5 bg-[#111111] rounded-full transition-all duration-200 ${mobileOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-0.5 bg-[#111111] rounded-full transition-all duration-200 ${mobileOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
        </button>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden bg-white shadow-elevated border-t border-[#EBEBEB] rounded-b-2xl overflow-hidden">
          <div className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="text-[16px] text-[#111111] font-medium py-4 px-6 border-b border-[#F5F5F5] hover:bg-[#FAFAFA] transition-colors duration-150 last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
            <div className="px-6 py-4">
              {user ? (
                <UserSection onMobileClose={() => setMobileOpen(false)} />
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center text-[15px] font-medium text-[#666666] hover:text-[#111111] py-2.5 rounded-[10px] border border-[#D4D4D4] hover:bg-[#F8F8F8] transition-all duration-150"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center bg-gradient-to-r from-[#37B67F] to-[#2EA370] text-white font-semibold text-[15px] py-2.5 rounded-full transition-all duration-150"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
