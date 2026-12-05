// Datas sempre exibidas no fuso de Taboão da Serra.
export const TIME_ZONE = 'America/Sao_Paulo'

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
export const WEEKDAYS_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

/** "YYYY-MM-DD" da data no fuso local do grupo. */
export function dayKey(date: Date | string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(date))
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(date))
}

export function formatTime(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' }).format(
    new Date(date),
  )
}

/** "Dezembro de 2026". */
export function formatMonth(year: number, month: number): string {
  const text = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month, 1)),
  )
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "10:00:00" → "10h"; "10:30:00" → "10h30". */
export function formatClock(time: string): string {
  const [h, m] = time.split(':')
  return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`
}

/** Converte ISO para o valor de <input type="datetime-local"> no fuso do grupo. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
  return parts.replace(' ', 'T')
}

/** Valor de <input type="datetime-local"> (hora de Brasília, UTC-3) → ISO. */
export function fromLocalInput(value: string): string | null {
  return value ? new Date(`${value}:00-03:00`).toISOString() : null
}
