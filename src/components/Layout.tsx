import { useState } from 'react'
import { Link, NavLink, Outlet, useOutletContext } from 'react-router-dom'
import { getSettings } from '../api/content'
import { CNPJ, LEMA, PONTO_DE_CULTURA, RAZAO_SOCIAL } from '../content/institucional'
import { useAsync } from '../hooks/useAsync'
import type { SettingsRow } from '../lib/database.types'
import { fullAddress } from '../lib/social'
import { SocialLinks } from './SocialLinks'

const NAV = [
  { to: '/', label: 'Início', end: true },
  { to: '/o-espaco', label: 'O Espaço' },
  { to: '/atividades', label: 'Atividades' },
  { to: '/eventos', label: 'Agenda' },
  { to: '/galeria', label: 'Galeria' },
]

export function Layout() {
  const settings = useAsync(getSettings)
  const [open, setOpen] = useState(false)

  if (settings.loading) return <p className="center muted">Carregando…</p>
  if (settings.error || !settings.data) return <p className="center error">Não foi possível carregar o site.</p>

  const s = settings.data
  const close = () => setOpen(false)

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand" onClick={close}>
          <img className="brand__logo" src="/logo.svg" alt="" width={46} height={46} />
          <span>{s.group_name}</span>
        </Link>
        <button className="menu-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
          ☰
        </button>
        <nav className={open ? 'open' : ''}>
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={close}>
              {item.label}
            </NavLink>
          ))}
          <Link className="button nav-cta" to="/inscricao" onClick={close}>Participe</Link>
        </nav>
      </header>

      <main>
        <Outlet context={s} />
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__brand">
            <img src="/logo.svg" alt="" width={72} height={72} />
            <div>
              <strong>{s.group_name}</strong>
              <p className="muted">{LEMA}</p>
            </div>
          </div>
          <div className="footer__info">
            <p>{fullAddress(s)}</p>
            {s.email && <p><a href={`mailto:${s.email}`}>{s.email}</a></p>}
            <SocialLinks settings={s} />
          </div>
          <div className="footer__legal">
            <p>Ponto de Cultura · ID {PONTO_DE_CULTURA.id}</p>
            <p>{RAZAO_SOCIAL}<br />CNPJ {CNPJ}</p>
            <Link className="footer__admin" to="/admin">Área do administrador</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

export function useSettings(): SettingsRow {
  return useOutletContext<SettingsRow>()
}
