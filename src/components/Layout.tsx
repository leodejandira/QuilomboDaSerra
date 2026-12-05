import { useState } from 'react'
import { Link, NavLink, Outlet, useOutletContext } from 'react-router-dom'
import { getSettings } from '../api/content'
import { useAsync } from '../hooks/useAsync'
import type { SettingsRow } from '../lib/database.types'
import { fullAddress } from '../lib/social'
import { SocialLinks } from './SocialLinks'

const NAV = [
  { to: '/', label: 'Início', end: true },
  { to: '/eventos', label: 'Eventos' },
  { to: '/aulas', label: 'Aulas' },
]

export function Layout() {
  const settings = useAsync(getSettings)
  const [open, setOpen] = useState(false)

  if (settings.loading) return <p className="center muted">Carregando…</p>
  if (settings.error || !settings.data) return <p className="center error">Não foi possível carregar o site.</p>

  const s = settings.data

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand__mark" aria-hidden="true">◐</span>
          {s.group_name}
        </Link>
        <button className="menu-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
          ☰
        </button>
        <nav className={open ? 'open' : ''}>
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main>
        <Outlet context={s} />
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <div>
            <strong>{s.group_name}</strong>
            <p className="muted">{fullAddress(s)}</p>
          </div>
          <SocialLinks settings={s} />
          <Link className="footer__admin" to="/admin">Área do administrador</Link>
        </div>
      </footer>
    </div>
  )
}

export function useSettings(): SettingsRow {
  return useOutletContext<SettingsRow>()
}
