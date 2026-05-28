import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import AuthLayout from '@/pages/auth/AuthLayout'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPage from '@/pages/auth/ForgotPage'
import ResetPage from '@/pages/auth/ResetPage'
import AppLayout from '@/pages/app/AppLayout'
import DashboardPage from '@/pages/app/DashboardPage'
import ScannerPage from '@/pages/app/ScannerPage'
import HistoryPage from '@/pages/app/HistoryPage'
import PlansPage from '@/pages/app/PlansPage'
import ProfilePage from '@/pages/app/ProfilePage'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route element={<PublicRoute><AuthLayout /></PublicRoute>}>
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot"   element={<ForgotPage />} />
        <Route path="/reset" element={<ResetPage />} />
      </Route>

      {/* Protected app routes */}
      <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/scanner"   element={<ScannerPage />} />
        <Route path="/history"   element={<HistoryPage />} />
        <Route path="/plans"     element={<PlansPage />} />
        <Route path="/profile"   element={<ProfilePage />} />
      </Route>

      {/* Default redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
