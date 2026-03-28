import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/layout/Navbar'
import Home from './pages/Home'
import PortfolioLab from './pages/PortfolioLab'
import CrashSimulator from './pages/CrashSimulator'
import MyPortfolios from './pages/MyPortfolios'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import NotFound from './pages/NotFound'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

function PublicOnlyRoute({ children }) {
  const { user } = useAuth()
  if (user) return <Navigate to="/" replace />
  return children
}

const AUTH_PATHS = ['/login', '/signup', '/forgot-password']

function AppRoutes() {
  const location = useLocation()
  const isAuthPage = AUTH_PATHS.includes(location.pathname)
  return (
    <>
      {!isAuthPage && <Navbar />}
      <div key={location.pathname} className="page-transition">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/portfolio-lab" element={<ProtectedRoute><PortfolioLab /></ProtectedRoute>} />
          <Route path="/crash-simulator" element={<ProtectedRoute><CrashSimulator /></ProtectedRoute>} />
          <Route path="/my-portfolios" element={<ProtectedRoute><MyPortfolios /></ProtectedRoute>} />
          <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />
          <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
