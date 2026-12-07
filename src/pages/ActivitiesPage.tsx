import { Link } from 'react-router-dom'
import { listClasses } from '../api/content'
import { ClassSchedule } from '../components/ClassSchedule'
import { Location } from '../components/Location'
import { SocialLinks } from '../components/SocialLinks'
import { useAsync } from '../hooks/useAsync'
import { useItems, useSettings } from '../lib/site'

export function ActivitiesPage() {
  const settings = useSettings()
  const classes = useAsync(listClasses)
  const activities = useItems('activity')
  const axes = useItems('axis')
  const scheduled = new Set((classes.data ?? []).map((c) => c.title.toLowerCase()))

  return (
    <>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Atividades</p>
          <h1>Tem lugar para todo mundo no Beco</h1>
          <p className="lead">
            Atividades gratuitas para crianças, jovens e adultos da comunidade. Chegue alguns minutos antes, com roupa
            confortável, e fale com a gente.
          </p>
        </div>
      </section>

      <section className="container section grid-2">
        <div>
          <h2>Horários da semana</h2>
          <div className="card">
            {classes.loading && <p className="muted">Carregando…</p>}
            {classes.error && <p className="error">{classes.error}</p>}
            {classes.data && <ClassSchedule classes={classes.data} />}
          </div>
          <Link className="button cta-block" to="/inscricao">Faça sua pré-inscrição</Link>
        </div>
        <div>
          <h2>Tudo o que acontece aqui</h2>
          <p className="muted">
            Em amarelo, as que têm horário fixo na semana. As outras acontecem em ciclos, oficinas e eventos,
            divulgados no Instagram e no WhatsApp.
          </p>
          <ul className="tags">
            {activities.map((a) => (
              <li key={a.id} className={scheduled.has(a.title.toLowerCase()) ? 'on' : undefined}>{a.title}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container section">
        <h2>Eixos de atuação</h2>
        <ul className="list-links">
          {axes.map((e) => (
            <li key={e.id}>
              <Link to={e.link ? `/publicacoes/${e.link}` : '/o-espaco'}>
                <strong>{e.title}</strong>
                <span>{e.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section">
        <h2>Local</h2>
        <Location settings={settings} />
        <h2 className="section__title">Fale com a gente</h2>
        <SocialLinks settings={settings} />
      </section>
    </>
  )
}
