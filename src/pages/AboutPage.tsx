import { ImpactNumbers, Partners, Recognitions, SdgList, Timeline, Values } from '../components/Institutional'
import { Support } from '../components/Support'
import { RichText } from '../lib/richtext'
import { useSettings } from '../lib/site'

export function AboutPage() {
  const s = useSettings()

  return (
    <>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">O Espaço</p>
          <h1>{s.tagline || s.group_name}</h1>
          {s.about_intro && <p className="lead">{s.about_intro}</p>}
        </div>
      </section>

      {s.history && (
        <section className="container section narrow">
          <h2>Nossa história</h2>
          <RichText source={s.history} />
        </section>
      )}

      <section className="band band--yellow band--compact">
        <div className="container">
          <ImpactNumbers />
        </div>
      </section>

      <section className="container section grid-2">
        <div>
          <h2>Missão</h2>
          <p>{s.mission}</p>
        </div>
        <div>
          <h2>Visão</h2>
          <p>{s.vision}</p>
        </div>
      </section>

      <section className="container section">
        <h2>Valores</h2>
        <Values />
      </section>

      <section className="container section narrow">
        <h2>Linha do tempo</h2>
        <Timeline />
      </section>

      <section className="band band--ink">
        <div className="container grid-2">
          <Recognitions />
          <div>
            <p className="eyebrow">Parcerias e articulações</p>
            <Partners />
          </div>
        </div>
      </section>

      <Support />

      {s.sdgs.length > 0 && (
        <section className="container section">
          <h2>Objetivos de Desenvolvimento Sustentável</h2>
          <SdgList />
        </section>
      )}

      <section className="container section">
        <p className="muted small legal">
          {[s.legal_name, s.cnpj && `CNPJ ${s.cnpj}`, s.motto].filter(Boolean).join(' · ')}
        </p>
      </section>
    </>
  )
}
