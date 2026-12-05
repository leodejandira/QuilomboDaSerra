import { Link } from 'react-router-dom'
import { listClasses } from '../api/content'
import { ClassSchedule } from '../components/ClassSchedule'
import { useSettings } from '../components/Layout'
import { Location } from '../components/Location'
import { SocialLinks } from '../components/SocialLinks'
import { useAsync } from '../hooks/useAsync'

export function ClassesPage() {
  const settings = useSettings()
  const classes = useAsync(listClasses)

  return (
    <section className="container section">
      <h1>Horários das aulas</h1>
      <p className="muted">
        Venha conhecer! Não precisa de experiência: use roupa confortável e chegue alguns minutos antes.
      </p>

      <div className="card">
        {classes.loading && <p className="muted">Carregando…</p>}
        {classes.error && <p className="error">{classes.error}</p>}
        {classes.data && <ClassSchedule classes={classes.data} />}
      </div>
      <Link className="button cta-block" to="/inscricao">Faça sua pré-inscrição</Link>

      <h2 className="section__title">Local</h2>
      <Location settings={settings} />

      <h2 className="section__title">Fale com a gente</h2>
      <SocialLinks settings={settings} />
    </section>
  )
}
