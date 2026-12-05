import { useState } from 'react'
import { listEvents } from '../api/content'
import { Calendar } from '../components/Calendar'
import { EventItem } from '../components/EventItem'
import { useAsync } from '../hooks/useAsync'
import { dayKey, formatDate } from '../lib/dates'

export function EventsPage() {
  const events = useAsync(listEvents)
  const [today] = useState(() => dayKey(new Date()))
  const [view, setView] = useState(() => ({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 }))
  const [selected, setSelected] = useState<string | null>(null)

  if (events.loading) return <p className="center muted">Carregando…</p>
  if (events.error) return <p className="center error">{events.error}</p>

  const all = events.data ?? []
  const upcoming = all.filter((e) => dayKey(e.ends_at ?? e.starts_at) >= today)
  const shown = selected ? all.filter((e) => dayKey(e.starts_at) === selected) : upcoming

  return (
    <section className="container section">
      <h1>Calendário de eventos</h1>
      <p className="muted">Rodas, batizados, oficinas e encontros do grupo e da comunidade.</p>

      <div className="events-layout">
        <Calendar
          year={view.year}
          month={view.month}
          events={all}
          selected={selected}
          onSelect={setSelected}
          onMonthChange={(year, month) => setView({ year, month })}
        />
        <div>
          <div className="section__head">
            <h2>{selected ? formatDate(`${selected}T12:00:00-03:00`) : 'Próximos eventos'}</h2>
            {selected && <button className="link" onClick={() => setSelected(null)}>Ver todos</button>}
          </div>
          {shown.length ? (
            shown.map((e) => <EventItem key={e.id} event={e} />)
          ) : (
            <p className="muted">Nenhum evento agendado.</p>
          )}
        </div>
      </div>
    </section>
  )
}
