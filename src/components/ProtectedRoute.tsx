import { Navigate } from 'react-router-dom'
import { useAuthContext } from '../hooks/AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAdmin?: boolean
}

export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuthContext()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner">⚽</div>
        <p>Cargando...</p>
      </div>
    )
  }

  // No autenticado → login
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Autenticado pero no autorizado → pantalla de pago
  if (!profile?.is_authorized) {
    return <Navigate to="/pago" replace />
  }

  // Requiere admin pero no lo es
  if (requireAdmin && !profile?.is_admin) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
