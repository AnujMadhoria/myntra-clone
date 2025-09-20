import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../ui/LoadingSpinner'

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // If user is authenticated, redirect to the intended page or home
  if (user) {
    const from = location.state?.from || '/'
    return <Navigate to={from} replace />
  }

  // If user is not authenticated, render the public component (login/register)
  return children
}

export default PublicRoute