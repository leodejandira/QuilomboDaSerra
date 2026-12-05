import { formatDate, formatTime } from '../lib/dates'
import type { EventRow } from '../lib/database.types'
import { mapLink } from '../lib/social'
import { Icon } from './Icon'

export function EventItem({ event }: { event: EventRow }) {
  const start = new Date(event.starts_at)
  const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', timeZone: 'America/Sao_Paulo' }).format(start)
  const month = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'America/Sao_Paulo' }).format(start)
  const time = event.ends_at
    ? `${formatTime(event.starts_at)} às ${formatTime(event.ends_at)}`
    : formatTime(event.starts_at)
  const place = [event.location_name, event.address].filter(Boolean).join(' · ')

  return (
    <article className="event">
      <div className="event__date">
        <span>{day}</span>
        <small>{month.replace('.', '')}</small>
      </div>
      <div className="event__body">
        <h3>{event.title}</h3>
        <p className="muted">
          <Icon name="clock" /> {formatDate(event.starts_at)}, {time}
        </p>
        {place && (
          <p className="muted">
            <Icon name="pin" />{' '}
            {event.address ? (
              <a href={mapLink(event.address)} target="_blank" rel="noreferrer">{place}</a>
            ) : (
              place
            )}
          </p>
        )}
        {event.description && <p>{event.description}</p>}
      </div>
    </article>
  )
}
