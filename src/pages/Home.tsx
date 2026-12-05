import { Link } from 'react-router-dom'
import { listClasses, listPosts, listUpcomingEvents } from '../api/content'
import { ClassSchedule } from '../components/ClassSchedule'
import { EventItem } from '../components/EventItem'
import { Berimbau } from '../components/Illustration'
import { useSettings } from '../components/Layout'
import { Location } from '../components/Location'
import { PostCarousel } from '../components/PostCarousel'
import { SocialLinks } from '../components/SocialLinks'
import { useAsync } from '../hooks/useAsync'

export function Home() {
  const settings = useSettings()
  const posts = useAsync(listPosts)
  const events = useAsync(() => listUpcomingEvents(3))
  const classes = useAsync(listClasses)

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div>
            <p className="eyebrow">Grupo de capoeira</p>
            <h1>{settings.group_name}</h1>
            <p className="hero__tagline">{settings.tagline}</p>
            <div className="hero__actions">
              <Link className="button" to="/aulas">Ver horários das aulas</Link>
              <Link className="button secondary" to="/eventos">Próximos eventos</Link>
            </div>
            <SocialLinks settings={settings} />
          </div>
          <div className="hero__art"><Berimbau /></div>
        </div>
      </section>

      <section className="container section">
        <h2 className="section__title">Publicações</h2>
        {posts.error ? <p className="error">{posts.error}</p> : <PostCarousel posts={posts.data ?? []} />}
      </section>

      <section className="container section grid-2">
        <div>
          <div className="section__head">
            <h2 className="section__title">Próximos eventos</h2>
            <Link to="/eventos">Ver calendário →</Link>
          </div>
          {events.data?.length ? (
            events.data.map((e) => <EventItem key={e.id} event={e} />)
          ) : (
            !events.loading && <p className="muted">Nenhum evento agendado no momento.</p>
          )}
        </div>
        <div>
          <div className="section__head">
            <h2 className="section__title">Aulas</h2>
            <Link to="/aulas">Detalhes →</Link>
          </div>
          {classes.data && <ClassSchedule classes={classes.data} />}
        </div>
      </section>

      <section className="container section">
        <h2 className="section__title">Onde estamos</h2>
        <Location settings={settings} />
      </section>
    </>
  )
}
