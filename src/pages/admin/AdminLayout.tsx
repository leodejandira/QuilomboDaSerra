import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'

const TABS = [
  { to: '/admin/publicacoes', label: 'Publicações' },
  { to: '/admin/fotos', label: 'Fotos' },
  { to: '/admin/eventos', label: 'Eventos' },
  { to: '/admin/aulas', label: 'Atividades' },
  { to: '/admin/inscricoes', label: 'Inscrições' },
  { to: '/admin/institucional', label: 'Institucional' },
  { to: '/admin/informacoes', label: 'Contato e redes' },
  { to: '/admin/backup', label: 'Backup' },
]

export function AdminLayout() {
  const { signOut } = useAuth()

  return (
    <div className="admin">
      <header className="admin__bar">
        <strong>Painel</strong>
        <nav>
          {TABS.map((t) => <NavLink key={t.to} to={t.to}>{t.label}</NavLink>)}
        </nav>
        <div className="admin__right">
          <Link to="/">Ver site</Link>
          <button className="link" onClick={() => void signOut()}>Sair</button>
        </div>
      </header>
      <main className="container section">
        <Outlet />
      </main>
    </div>
  )
}
