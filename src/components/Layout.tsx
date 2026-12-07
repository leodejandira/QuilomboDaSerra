import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { getSettings, listItems } from '../api/content'
import { useAsync } from '../hooks/useAsync'
import type { SiteData } from '../lib/site'
import { logoUrl } from '../lib/site'
import { fullAddress } from '../lib/social'
import { SocialLinks } from './SocialLinks'

const NAV = [
  { to: '/', label: 'Início', end: true },
  { to: '/o-espaco', label: 'O Espaço' },
  { to: '/atividades', label: 'Atividades' },
  { to: '/eventos', label: 'Agenda' },
  { to: '/galeria', label: 'Galeria' },
  { to: '/apoie', label: 'Apoie' },
]

async function loadSite(): Promise<SiteData> {
  const [settings, items] = await Promise.all([getSettings(), listItems()])
  return { settings, items }
}

/** Ao trocar de página, volta ao topo; com #âncora, rola até ela (espera a página desenhar). */
function useScrollOnNavigate(ready: boolean) {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!ready) return
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    let tries = 0
    const timer = window.setInterval(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el || ++tries > 20) {
        window.clearInterval(timer)
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 100)
    return () => window.clearInterval(timer)
  }, [pathname, hash, ready])
}

export function Layout() {
  const site = useAsync(loadSite)
  const [open, setOpen] = useState(false)
  useScrollOnNavigate(!site.loading)

  if (site.loading) return <p className="center muted">Carregando…</p>
  if (site.error || !site.data) return <p className="center error">Não foi possível carregar o site.</p>

  const s = site.data.settings
  const logo = logoUrl(s)
  const close = () => setOpen(false)

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand" onClick={close}>
          <img className="brand__logo" src={logo} alt="" width={46} height={46} />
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
        <Outlet context={site.data} />
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__brand">
            <img src={logo} alt="" width={72} height={72} />
            <div>
              <strong>{s.group_name}</strong>
              {s.motto && <p className="muted">{s.motto}</p>}
            </div>
          </div>
          <div className="footer__info">
            <p>{fullAddress(s)}</p>
            {s.email && <p><a href={`mailto:${s.email}`}>{s.email}</a></p>}
            <SocialLinks settings={s} />
          </div>
          <div className="footer__legal">
            {s.culture_point_id && <p>Ponto de Cultura · ID {s.culture_point_id}</p>}
            {(s.legal_name || s.cnpj) && (
              <p>
                {s.legal_name}
                {s.cnpj && <><br />CNPJ {s.cnpj}</>}
              </p>
            )}
            <Link className="footer__admin" to="/admin">Área do administrador</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
