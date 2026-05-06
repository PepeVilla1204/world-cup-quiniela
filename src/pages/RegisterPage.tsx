import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../hooks/AuthContext'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { signUp } = useAuthContext()
  const navigate = useNavigate()

  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [celular, setCelular] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }

    if (password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')
      return
    }

    // Validar formato de celular venezolano
    const celularRegex = /^(0412|0414|0416|0424|0426)\d{7}$/
    if (!celularRegex.test(celular.replace(/\s|-/g, ''))) {
      toast.error('Ingresa un número de celular venezolano válido (ej: 04121234567)')
      return
    }

    setLoading(true)
    try {
      await signUp(email, password, celular, nombre)
      toast.success('¡Registro exitoso! Tu cuenta está pendiente de activación.')
      navigate('/')
    } catch (err: any) {
      if (err.message?.includes('already registered')) {
        toast.error('Este correo ya está registrado. Intenta iniciar sesión.')
      } else {
        toast.error(err.message || 'Error al registrarse')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-icon">⚽</span>
          <h1>World Cup Quiniela</h1>
          <p>Crea tu cuenta para participar</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="nombre">
              Nombre completo <span className="required">*</span>
            </label>
            <input
              id="nombre"
              type="text"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              placeholder="Tu nombre completo"
              required
              autoComplete="name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Correo electrónico <span className="required">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="celular">
              Celular <span className="required">*</span>
            </label>
            <input
              id="celular"
              type="tel"
              value={celular}
              onChange={e => setCelular(e.target.value)}
              placeholder="04121234567"
              required
              maxLength={11}
              autoComplete="tel"
            />
            <small className="field-hint">Formato: 0412, 0414, 0416, 0424 o 0426 + 7 dígitos</small>
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Contraseña <span className="required">*</span>
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">
              Confirmar contraseña <span className="required">*</span>
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Repite tu contraseña"
              required
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Registrando...' : 'Crear Cuenta'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login">Inicia sesión aquí</Link>
        </p>
      </div>
    </div>
  )
}
