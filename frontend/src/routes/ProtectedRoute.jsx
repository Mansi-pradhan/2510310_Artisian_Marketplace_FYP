import { Navigate, Outlet } from 'react-router-dom'
import LoadingSpinner from '../components/common/LoadingSpinner.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <main className="flex min-h-screen items-center justify-center bg-paper"><LoadingSpinner label="Restoring your session" light={false} /></main>
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

export default ProtectedRoute
