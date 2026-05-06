import { useAuthContext } from '../hooks/AuthContext'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { profile, signOut } = useAuthContext()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch {
      toast.error('Error al cerrar sesión')
    }
  }

  return (
    <div className="dashboard-container">
      {/* Navbar */}
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <span>⚽</span>
          <span>World Cup Quiniela</span>
        </div>
        <div className="nav-actions">
          {profile?.is_admin && (
            <Link to="/admin" className="btn-admin-link">
              ⚙️ Panel Admin
            </Link>
          )}
          <span className="nav-user">{profile?.nombre || profile?.email}</span>
          <button className="btn-outline-sm" onClick={handleSignOut}>
            Salir
          </button>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="dashboard-main">
        <div className="welcome-card">
          <h1>🏆 ¡Bienvenido, {profile?.nombre || 'jugador'}!</h1>
          <p>Tu cuenta está activa. Aquí podrás hacer tus predicciones del Mundial.</p>
          <div className="welcome-info">
            <div className="info-item">
              <span className="info-label">Correo:</span>
              <span>{profile?.email}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Celular:</span>
              <span>{profile?.celular}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Estado:</span>
              <span className="status-active">✅ Cuenta Activa</span>
            </div>
          </div>
        </div>

        {/* Placeholder para funcionalidades futuras */}
        <div className="features-grid">
          <div className="feature-card coming-soon">
            <span className="feature-icon">📋</span>
            <h3>Mis Predicciones</h3>
            <p>Próximamente podrás registrar tus predicciones de partidos.</p>
          </div>
          <div className="feature-card coming-soon">
            <span className="feature-icon">🏅</span>
            <h3>Tabla de Posiciones</h3>
            <p>Compite con otros participantes y mira tu ranking.</p>
          </div>
          <div className="feature-card coming-soon">
            <span className="feature-icon">📅</span>
            <h3>Fixture</h3>
            <p>Consulta los partidos del Mundial y sus resultados.</p>
          </div>
        </div>
      </main>
    </div>
  )
}
