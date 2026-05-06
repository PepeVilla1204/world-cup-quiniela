import { Navigate } from 'react-router-dom'
import { useAuthContext } from '../hooks/AuthContext'

interface AuthRouteProps {
  children: React.ReactNode
}

export default function AuthRoute({ children }: AuthRouteProps) {
  const { user, profile, loading } = useAuthContext()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner">⚽</div>
        <p>Cargando...</p>
      </div>
    )
  }

  // Si ya está autenticado, redirigir según estado
  if (user) {
    if (!profile?.is_authorized) {
      return <Navigate to="/pago" replace />
    }
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
