import { formatClock, WEEKDAYS } from '../lib/dates'
import type { ClassRow } from '../lib/database.types'

/** Aulas agrupadas por dia da semana (segunda primeiro). */
export function ClassSchedule({ classes }: { classes: ClassRow[] }) {
  if (!classes.length) return <p className="muted">Horários em breve.</p>

  const order = [1, 2, 3, 4, 5, 6, 0]
  const days = order
    .map((weekday) => ({ weekday, items: classes.filter((c) => c.weekday === weekday) }))
    .filter((d) => d.items.length)

  return (
    <div className="schedule">
      {days.map(({ weekday, items }) => (
        <div key={weekday} className="schedule__day">
          <h3>{WEEKDAYS[weekday]}</h3>
          <ul>
            {items.map((c) => (
              <li key={c.id}>
                <span className="schedule__time">{formatClock(c.start_time)} – {formatClock(c.end_time)}</span>
                <span>
                  {c.title}
                  {c.audience && <small className="muted"> · {c.audience}</small>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
