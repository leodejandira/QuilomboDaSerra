import { Link } from 'react-router-dom'
import { listClasses, listPhotos, listPosts, listUpcomingEvents } from '../api/content'
import { ClassSchedule } from '../components/ClassSchedule'
import { EventItem } from '../components/EventItem'
import { Hero } from '../components/Hero'
import { useSettings } from '../components/Layout'
import { Location } from '../components/Location'
import { PostCarousel } from '../components/PostCarousel'
import { useAsync } from '../hooks/useAsync'

export function Home() {
  const settings = useSettings()
  const photos = useAsync(listPhotos)
  const posts = useAsync(listPosts)
  const events = useAsync(() => listUpcomingEvents(3))
  const classes = useAsync(listClasses)

  return (
    <>
      {!photos.loading && <Hero settings={settings} photos={photos.data ?? []} />}

      <section className="container section">
        <h2 className="section__title">Conheça a capoeira</h2>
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
          <Link className="button cta-block" to="/inscricao">Faça sua pré-inscrição</Link>
        </div>
      </section>

      <section className="container section">
        <h2 className="section__title">Onde estamos</h2>
        <Location settings={settings} />
      </section>
    </>
  )
}
