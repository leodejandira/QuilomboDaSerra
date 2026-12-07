import { Link } from 'react-router-dom'
import { listClasses, listPhotos, listPosts, listUpcomingEvents } from '../api/content'
import { ClassSchedule } from '../components/ClassSchedule'
import { EventItem } from '../components/EventItem'
import { Hero } from '../components/Hero'
import { Axes, ImpactNumbers, Partners, Recognitions, SdgList } from '../components/Institutional'
import { Location } from '../components/Location'
import { PostCarousel } from '../components/PostCarousel'
import { useAsync } from '../hooks/useAsync'
import { useSettings } from '../lib/site'

/** Quantas fotos (as primeiras da aba Fotos) passam no topo. */
const HERO_PHOTOS = 5

export function Home() {
  const settings = useSettings()
  const photos = useAsync(listPhotos)
  const posts = useAsync(listPosts)
  const events = useAsync(() => listUpcomingEvents(3))
  const classes = useAsync(listClasses)

  return (
    <>
      {!photos.loading && <Hero settings={settings} photos={(photos.data ?? []).slice(0, HERO_PHOTOS)} />}

      <section className="band band--yellow">
        <div className="container">
          <ImpactNumbers />
          <div className="impact__cta">
            <p>Toda essa história é mantida pela comunidade e por doações.</p>
            <Link className="button button--ink" to="/apoie">Apoie o Espaço</Link>
          </div>
        </div>
      </section>

      <section className="container section intro">
        <div>
          <p className="eyebrow">Quem somos</p>
          <h2>Cultura que nasce no beco e transforma territórios</h2>
        </div>
        <div>
          <p className="lead">{settings.mission}</p>
          <Link to="/o-espaco">Conheça nossa história →</Link>
        </div>
      </section>

      <section className="container section">
        <p className="eyebrow">O que fazemos</p>
        <h2>Eixos de atuação</h2>
        <Axes />
      </section>

      <section className="container section">
        <div className="section__head">
          <div>
            <p className="eyebrow">Histórias e projetos</p>
            <h2>Do Beco para o mundo</h2>
          </div>
        </div>
        {posts.error ? <p className="error">{posts.error}</p> : <PostCarousel posts={posts.data ?? []} />}
      </section>

      <section className="container section grid-2">
        <div>
          <div className="section__head">
            <h2>Agenda</h2>
            <Link to="/eventos">Ver calendário →</Link>
          </div>
          {events.data?.length ? (
            events.data.map((e) => <EventItem key={e.id} event={e} />)
          ) : (
            !events.loading && <p className="muted">Nenhum evento agendado no momento. Acompanhe pelo Instagram!</p>
          )}
        </div>
        <div>
          <div className="section__head">
            <h2>Atividades da semana</h2>
            <Link to="/atividades">Todas →</Link>
          </div>
          {classes.data && <ClassSchedule classes={classes.data} />}
          <Link className="button cta-block" to="/inscricao">Faça sua pré-inscrição</Link>
        </div>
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

      <section className="container section">
        <p className="eyebrow">Agenda 2030 da ONU</p>
        <h2>Objetivos de Desenvolvimento Sustentável</h2>
        <SdgList />
      </section>

      <section className="container section">
        <h2>Onde estamos</h2>
        <Location settings={settings} />
      </section>
    </>
  )
}
