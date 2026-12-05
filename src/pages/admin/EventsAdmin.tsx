import { Link } from 'react-router-dom'
import { listEvents } from '../../api/content'
import { useAsync } from '../../hooks/useAsync'
import { dayKey, formatDate, formatTime } from '../../lib/dates'

export function EventsAdmin() {
  const events = useAsync(listEvents)
  const today = dayKey(new Date())

  if (events.loading) return <p className="muted">Carregando…</p>
  if (events.error) return <p className="error">{events.error}</p>

  return (
    <>
      <div className="section__head">
        <h1>Eventos</h1>
        <Link className="button" to="/admin/eventos/novo">+ Novo evento</Link>
      </div>
      {!events.data?.length && <p className="muted">Nenhum evento cadastrado.</p>}
      <ul className="list">
        {events.data?.map((e) => (
          <li key={e.id} className="card row">
            <div className="grow">
              <h3>
                {e.title} {dayKey(e.starts_at) < today && <span className="badge">Passado</span>}
              </h3>
              <p className="muted small">
                {formatDate(e.starts_at)}, {formatTime(e.starts_at)} · {e.location_name || 'Local a definir'}
              </p>
            </div>
            <Link className="button" to={`/admin/eventos/${e.id}`}>Editar</Link>
          </li>
        ))}
      </ul>
    </>
  )
}
