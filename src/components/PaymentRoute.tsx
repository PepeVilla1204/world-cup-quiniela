import { Navigate } from 'react-router-dom'
import { useAuthContext } from '../hooks/AuthContext'

interface PaymentRouteProps {
  children: React.ReactNode
}

export default function PaymentRoute({ children }: PaymentRouteProps) {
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

  // Ya autorizado → dashboard
  if (profile?.is_authorized) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
