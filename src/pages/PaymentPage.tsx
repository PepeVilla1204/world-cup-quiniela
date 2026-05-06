import { useAuthContext } from '../hooks/AuthContext'
import toast from 'react-hot-toast'

export default function PaymentPage() {
  const { profile, signOut, refreshProfile } = useAuthContext()

  const handleCopyWhatsApp = () => {
    navigator.clipboard.writeText('04121073604')
    toast.success('Número copiado al portapapeles')
  }

  const handleRefresh = async () => {
    await refreshProfile()
    toast.success('Estado actualizado')
  }

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch {
      toast.error('Error al cerrar sesión')
    }
  }

  return (
    <div className="payment-container">
      <div className="payment-card">
        {/* Encabezado */}
        <div className="payment-header">
          <span className="payment-icon">🔒</span>
          <h1>Cuenta Pendiente de Activación</h1>
          <p className="payment-subtitle">
            Hola <strong>{profile?.nombre || profile?.email}</strong>, tu cuenta está registrada
            pero aún no ha sido activada.
          </p>
        </div>

        {/* Instrucciones de pago */}
        <div className="payment-instructions">
          <h2>💳 Instrucciones de Pago</h2>

          <div className="payment-amount">
            <span className="amount-label">Costo de activación:</span>
            <span className="amount-value">$5 <small>(Tasa BCV)</small></span>
          </div>

          <div className="payment-method">
            <h3>📱 Pago Móvil</h3>
            <div className="payment-details">
              <div className="detail-row">
                <span className="detail-label">Banco:</span>
                <span className="detail-value">0102 — Banco de Venezuela</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Celular:</span>
                <span className="detail-value">04121073604</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Cédula:</span>
                <span className="detail-value">6.400.381</span>
              </div>
            </div>
          </div>

          <div className="payment-whatsapp">
            <h3>📸 Envía el Comprobante</h3>
            <p>
              Una vez realizado el pago, envía el <strong>capture / captura de pantalla</strong> del
              comprobante al siguiente WhatsApp para que tu cuenta sea activada:
            </p>
            <div className="whatsapp-box">
              <span className="whatsapp-number">📲 04121073604</span>
              <button
                className="btn-copy"
                onClick={handleCopyWhatsApp}
                title="Copiar número"
              >
                Copiar
              </button>
            </div>
            <a
              href="https://wa.me/584121073604?text=Hola%2C%20realic%C3%A9%20el%20pago%20de%20la%20quiniela.%20Adjunto%20el%20comprobante."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              💬 Abrir WhatsApp
            </a>
          </div>
        </div>

        {/* Aviso */}
        <div className="payment-notice">
          <p>
            ⏳ Tu cuenta será activada manualmente por el administrador una vez verificado el pago.
            Recibirás una notificación por correo cuando tu acceso esté habilitado.
          </p>
        </div>

        {/* Acciones */}
        <div className="payment-actions">
          <button className="btn-secondary" onClick={handleRefresh}>
            🔄 Verificar activación
          </button>
          <button className="btn-outline" onClick={handleSignOut}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )
}
