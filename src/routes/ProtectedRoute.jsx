import { Navigate } from 'react-router-dom'
import { useAuth } from '../store/authStore'
import { roleHome } from '../api/roles'
import Spinner from '../components/Spinner'

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()

  if (loading) return <Spinner full/>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={roleHome(user)} replace />
  return children
}
