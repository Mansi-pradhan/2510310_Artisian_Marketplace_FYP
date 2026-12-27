import { Navigate, Outlet } from 'react-router-dom'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute({ roles }) {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) {
    return <main className="flex min-h-screen items-center justify-center bg-paper"><LoadingSpinner label="Restoring your session" light={false} /></main>
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export default ProtectedRoute
