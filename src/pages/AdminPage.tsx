import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthContext } from '../hooks/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

interface UserProfile {
  id: string
  email: string
  celular: string
  nombre: string | null
  is_authorized: boolean
  is_admin: boolean
  created_at: string
}

export default function AdminPage() {
  const { profile } = useAuthContext()
  const navigate = useNavigate()
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'authorized'>('all')
  const [search, setSearch] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (!profile?.is_admin) {
      navigate('/')
      return
    }
    fetchUsers()
  }, [profile])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setUsers(data as UserProfile[])
    } catch (err: any) {
      toast.error('Error al cargar usuarios: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const authorizeUser = async (userId: string, userName: string | null, userEmail: string) => {
    setActionLoading(userId)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          is_authorized: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      if (error) throw error

      // Actualizar lista local
      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, is_authorized: true } : u)
      )

      toast.success(`✅ Usuario ${userName || userEmail} autorizado correctamente`)

      // Nota: La notificación por correo se maneja desde Supabase Edge Functions
      // Ver: supabase/functions/notify-user/index.ts
    } catch (err: any) {
      toast.error('Error al autorizar: ' + err.message)
    } finally {
      setActionLoading(null)
    }
  }

  const revokeUser = async (userId: string, userName: string | null) => {
    if (!confirm(`¿Revocar acceso a ${userName || userId}?`)) return
    setActionLoading(userId)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          is_authorized: false,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      if (error) throw error

      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, is_authorized: false } : u)
      )

      toast.success(`Acceso revocado para ${userName || userId}`)
    } catch (err: any) {
      toast.error('Error al revocar: ' + err.message)
    } finally {
      setActionLoading(null)
    }
  }

  const toggleAdmin = async (userId: string, currentIsAdmin: boolean, userName: string | null) => {
    if (!confirm(`¿${currentIsAdmin ? 'Quitar' : 'Dar'} permisos de admin a ${userName || userId}?`)) return
    setActionLoading(userId + '-admin')
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: !currentIsAdmin, updated_at: new Date().toISOString() })
        .eq('id', userId)

      if (error) throw error

      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, is_admin: !currentIsAdmin } : u)
      )

      toast.success(`Permisos de admin ${!currentIsAdmin ? 'otorgados' : 'removidos'}`)
    } catch (err: any) {
      toast.error('Error: ' + err.message)
    } finally {
      setActionLoading(null)
    }
  }

  const filteredUsers = users.filter(u => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'pending' && !u.is_authorized) ||
      (filter === 'authorized' && u.is_authorized)

    const matchesSearch =
      !search ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.nombre || '').toLowerCase().includes(search.toLowerCase()) ||
      u.celular.includes(search)

    return matchesFilter && matchesSearch
  })

  const pendingCount = users.filter(u => !u.is_authorized).length
  const authorizedCount = users.filter(u => u.is_authorized).length

  if (!profile?.is_admin) {
    return (
      <div className="admin-container">
        <p>Acceso denegado. Solo administradores.</p>
      </div>
    )
  }

  return (
    <div className="admin-container">
      {/* Encabezado */}
      <div className="admin-header">
        <div>
          <h1>⚙️ Panel de Administración</h1>
          <p>Gestión de usuarios — World Cup Quiniela</p>
        </div>
        <button className="btn-secondary" onClick={fetchUsers} disabled={loading}>
          🔄 Actualizar
        </button>
      </div>

      {/* Estadísticas */}
      <div className="admin-stats">
        <div className="stat-card stat-total">
          <span className="stat-number">{users.length}</span>
          <span className="stat-label">Total usuarios</span>
        </div>
        <div className="stat-card stat-pending">
          <span className="stat-number">{pendingCount}</span>
          <span className="stat-label">Pendientes</span>
        </div>
        <div className="stat-card stat-authorized">
          <span className="stat-number">{authorizedCount}</span>
          <span className="stat-label">Autorizados</span>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="admin-filters">
        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todos ({users.length})
          </button>
          <button
            className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pendientes ({pendingCount})
          </button>
          <button
            className={`filter-tab ${filter === 'authorized' ? 'active' : ''}`}
            onClick={() => setFilter('authorized')}
          >
            Autorizados ({authorizedCount})
          </button>
        </div>

        <input
          type="text"
          className="admin-search"
          placeholder="Buscar por nombre, correo o celular..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Tabla de usuarios */}
      {loading ? (
        <div className="admin-loading">Cargando usuarios...</div>
      ) : filteredUsers.length === 0 ? (
        <div className="admin-empty">
          {search ? 'No se encontraron usuarios con ese criterio.' : 'No hay usuarios en esta categoría.'}
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Celular</th>
                <th>Registro</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id} className={!u.is_authorized ? 'row-pending' : ''}>
                  <td>
                    <div className="user-cell">
                      <span className="user-avatar">
                        {(u.nombre || u.email)[0].toUpperCase()}
                      </span>
                      <div>
                        <div className="user-name">{u.nombre || '—'}</div>
                        {u.is_admin && <span className="badge-admin">Admin</span>}
                      </div>
                    </div>
                  </td>
                  <td className="cell-email">{u.email}</td>
                  <td className="cell-phone">{u.celular}</td>
                  <td className="cell-date">
                    {new Date(u.created_at).toLocaleDateString('es-VE', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
                  </td>
                  <td>
                    <span className={`status-badge ${u.is_authorized ? 'status-ok' : 'status-pending'}`}>
                      {u.is_authorized ? '✅ Activo' : '⏳ Pendiente'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      {!u.is_authorized ? (
                        <button
                          className="btn-authorize"
                          onClick={() => authorizeUser(u.id, u.nombre, u.email)}
                          disabled={actionLoading === u.id}
                        >
                          {actionLoading === u.id ? '...' : '✅ Autorizar'}
                        </button>
                      ) : (
                        <button
                          className="btn-revoke"
                          onClick={() => revokeUser(u.id, u.nombre)}
                          disabled={actionLoading === u.id}
                        >
                          {actionLoading === u.id ? '...' : '🚫 Revocar'}
                        </button>
                      )}
                      {u.id !== profile?.id && (
                        <button
                          className="btn-toggle-admin"
                          onClick={() => toggleAdmin(u.id, u.is_admin, u.nombre)}
                          disabled={actionLoading === u.id + '-admin'}
                          title={u.is_admin ? 'Quitar admin' : 'Hacer admin'}
                        >
                          {u.is_admin ? '👤' : '⭐'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
