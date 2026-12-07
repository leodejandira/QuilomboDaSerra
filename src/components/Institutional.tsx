import { Link } from 'react-router-dom'
import { CRONOLOGIA, EIXOS, IMPACTO, ODS, PARCEIROS, PONTO_DE_CULTURA } from '../content/institucional'

export function ImpactNumbers() {
  return (
    <ul className="impact">
      {IMPACTO.map((item) => (
        <li key={item.rotulo}>
          <strong>{item.numero}</strong>
          <span>{item.rotulo}</span>
        </li>
      ))}
    </ul>
  )
}

export function Axes() {
  return (
    <div className="axes">
      {EIXOS.map((eixo, i) => (
        <Link key={eixo.slug} to={`/publicacoes/${eixo.slug}`} className="axis">
          <span className="axis__n">{String(i + 1).padStart(2, '0')}</span>
          <h3>{eixo.titulo}</h3>
          <p>{eixo.texto}</p>
          <span className="axis__more">Saiba mais →</span>
        </Link>
      ))}
    </div>
  )
}

export function CultureSeal() {
  return (
    <div className="seal">
      <p className="eyebrow">Certificação</p>
      <h3>Ponto de Cultura</h3>
      <p>{PONTO_DE_CULTURA.texto}</p>
      <p className="muted small">
        ID {PONTO_DE_CULTURA.id} · certificado em {PONTO_DE_CULTURA.certificacao}
      </p>
    </div>
  )
}

export function Partners() {
  return (
    <ul className="partners">
      {PARCEIROS.map((p) => <li key={p}>{p}</li>)}
    </ul>
  )
}

export function SdgList() {
  return (
    <ul className="sdg">
      {ODS.map((o) => (
        <li key={o.n} style={{ background: o.cor }}>
          <strong>{o.n}</strong>
          <span>{o.nome}</span>
        </li>
      ))}
    </ul>
  )
}

export function Timeline() {
  return (
    <ol className="timeline">
      {CRONOLOGIA.map((item) => (
        <li key={item.data + item.texto} className={item.destaque ? 'highlight' : undefined}>
          <span className="timeline__date">{item.data}</span>
          <p>{item.texto}</p>
        </li>
      ))}
    </ol>
  )
}
