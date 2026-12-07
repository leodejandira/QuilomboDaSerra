import { Link } from 'react-router-dom'
import { SDGS } from '../lib/sdg'
import { useItems, useSettings } from '../lib/site'

export function ImpactNumbers() {
  const items = useItems('impact')
  return (
    <ul className="impact">
      {items.map((item) => (
        <li key={item.id}>
          <strong>{item.title}</strong>
          <span>{item.body}</span>
        </li>
      ))}
    </ul>
  )
}

export function Axes() {
  const items = useItems('axis')
  return (
    <div className="axes">
      {items.map((axis, i) => {
        const content = (
          <>
            <span className="axis__n">{String(i + 1).padStart(2, '0')}</span>
            <h3>{axis.title}</h3>
            <p>{axis.body}</p>
            {axis.link && <span className="axis__more">Saiba mais →</span>}
          </>
        )
        return axis.link ? (
          <Link key={axis.id} to={`/publicacoes/${axis.link}`} className="axis">{content}</Link>
        ) : (
          <div key={axis.id} className="axis">{content}</div>
        )
      })}
    </div>
  )
}

export function CultureSeal() {
  const s = useSettings()
  if (!s.culture_point_text) return null
  return (
    <div className="seal">
      <p className="eyebrow">Certificação</p>
      <h3>Ponto de Cultura</h3>
      <p>{s.culture_point_text}</p>
      {(s.culture_point_id || s.culture_point_date) && (
        <p className="muted small">
          {s.culture_point_id && <>ID {s.culture_point_id}</>}
          {s.culture_point_id && s.culture_point_date && ' · '}
          {s.culture_point_date && <>certificado em {s.culture_point_date}</>}
        </p>
      )}
    </div>
  )
}

/** Reconhecimentos (itens do painel) e a certificação de Ponto de Cultura. */
export function Recognitions() {
  const items = useItems('recognition')
  return (
    <div className="recognitions" id="reconhecimentos">
      {items.map((r) => (
        <div key={r.id} className="seal">
          <p className="eyebrow">Reconhecimento</p>
          <h3>{r.title}</h3>
          {r.body && <p>{r.body}</p>}
          {r.link && <a href={r.link} target="_blank" rel="noreferrer">Saiba mais →</a>}
        </div>
      ))}
      <CultureSeal />
    </div>
  )
}

export function Partners() {
  const items = useItems('partner')
  return (
    <ul className="partners">
      {items.map((p) => <li key={p.id}>{p.title}</li>)}
    </ul>
  )
}

export function SdgList() {
  const s = useSettings()
  return (
    <ul className="sdg">
      {[...s.sdgs].sort((a, b) => a - b).map((n) => (
        <li key={n} style={{ background: SDGS[n].cor }}>
          <strong>{n}</strong>
          <span>{SDGS[n].nome}</span>
        </li>
      ))}
    </ul>
  )
}

export function Timeline() {
  const items = useItems('timeline')
  return (
    <ol className="timeline">
      {items.map((item) => (
        <li key={item.id} className={item.highlight ? 'highlight' : undefined}>
          <span className="timeline__date">{item.title}</span>
          <p>{item.body}</p>
        </li>
      ))}
    </ol>
  )
}

export function Values() {
  const items = useItems('value')
  return (
    <ul className="values">
      {items.map((v) => (
        <li key={v.id}>
          <h3>{v.title}</h3>
          <p>{v.body}</p>
        </li>
      ))}
    </ul>
  )
}
