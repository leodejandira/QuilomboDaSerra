import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, isAdmin, loading } = useAuth()

  if (loading) return <p className="center muted">Carregando…</p>
  if (!session) return <Navigate to="/admin/login" replace />
  if (!isAdmin) return <p className="center error">Esta conta não tem acesso ao painel.</p>

  return children
}
