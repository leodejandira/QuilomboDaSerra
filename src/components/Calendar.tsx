import { useMemo } from 'react'
import { dayKey, formatMonth, WEEKDAYS_SHORT } from '../lib/dates'
import type { EventRow } from '../lib/database.types'

type Props = {
  year: number
  month: number // 0–11
  events: EventRow[]
  selected: string | null
  onSelect: (day: string | null) => void
  onMonthChange: (year: number, month: number) => void
}

const pad = (n: number) => String(n).padStart(2, '0')

export function Calendar({ year, month, events, selected, onSelect, onMonthChange }: Props) {
  const eventDays = useMemo(() => new Set(events.map((e) => dayKey(e.starts_at))), [events])
  const today = dayKey(new Date())

  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const shift = (delta: number) => {
    const d = new Date(Date.UTC(year, month + delta, 1))
    onMonthChange(d.getUTCFullYear(), d.getUTCMonth())
    onSelect(null)
  }

  return (
    <div className="calendar">
      <div className="calendar__head">
        <button className="round" onClick={() => shift(-1)} aria-label="Mês anterior">‹</button>
        <strong>{formatMonth(year, month)}</strong>
        <button className="round" onClick={() => shift(1)} aria-label="Próximo mês">›</button>
      </div>
      <div className="calendar__grid">
        {WEEKDAYS_SHORT.map((w) => <span key={w} className="calendar__weekday">{w}</span>)}
        {cells.map((day, i) => {
          if (day === null) return <span key={`blank-${i}`} />
          const key = `${year}-${pad(month + 1)}-${pad(day)}`
          const hasEvent = eventDays.has(key)
          const classes = ['calendar__day', hasEvent && 'has-event', key === today && 'today', key === selected && 'selected']
          return (
            <button
              key={key}
              className={classes.filter(Boolean).join(' ')}
              disabled={!hasEvent}
              onClick={() => onSelect(key === selected ? null : key)}
              aria-label={hasEvent ? `${day}, com evento` : String(day)}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}
