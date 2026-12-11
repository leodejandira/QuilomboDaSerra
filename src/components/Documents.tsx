import { useItems } from '../lib/site'
import { mediaUrl } from '../lib/supabase'

/** Prestação de contas: documentos públicos (PDF no site ou link externo). Some se não houver nenhum. */
export function Documents() {
  const docs = useItems('document').filter((d) => d.file_path || d.link)
  if (docs.length === 0) return null

  return (
    <section className="container section" id="prestacao-de-contas">
      <div className="docs">
        <p className="eyebrow docs__eyebrow">Transparência</p>
        <h2>Prestação de contas</h2>
        <p className="muted">Relatórios e balanços do Espaço, abertos a qualquer pessoa.</p>
        <ul className="docs__list">
          {docs.map((d) => {
            const isFile = Boolean(d.file_path)
            const href = isFile ? mediaUrl(d.file_path!) : d.link
            return (
              <li key={d.id}>
                <span className={isFile ? 'docs__badge' : 'docs__badge docs__badge--link'}>{isFile ? 'PDF' : 'LINK'}</span>
                <div>
                  <strong>{d.title}</strong>
                  {d.body && <small>{d.body}</small>}
                </div>
                {d.period ? <span className="docs__period">{d.period}</span> : <span />}
                <a className="docs__open" href={href} target="_blank" rel="noreferrer">
                  {isFile ? 'Baixar ↓' : 'Abrir ↗'}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
