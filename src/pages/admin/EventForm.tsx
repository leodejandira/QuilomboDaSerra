import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { deleteEvent, getEvent, saveEvent } from '../../api/content'
import { useAction } from '../../hooks/useAction'
import { useAsync } from '../../hooks/useAsync'
import { fromLocalInput, toLocalInput } from '../../lib/dates'
import type { EventRow } from '../../lib/database.types'

export function EventForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const event = useAsync<EventRow | null>(() => (id ? getEvent(id) : Promise.resolve(null)), [id])
  const { busy, error, run } = useAction()

  if (event.loading) return <p className="muted">Carregando…</p>
  if (event.error) return <p className="error">{event.error}</p>

  const current = event.data

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (name: string) => String(form.get(name)).trim()

    void run(async () => {
      await saveEvent(
        {
          title: text('title'),
          description: text('description'),
          starts_at: fromLocalInput(text('starts_at'))!,
          ends_at: fromLocalInput(text('ends_at')),
          location_name: text('location_name'),
          address: text('address'),
        },
        current?.id,
      )
      navigate('/admin/eventos')
    })
  }

  function onDelete() {
    if (!current || !window.confirm(`Excluir "${current.title}"? Essa ação não pode ser desfeita.`)) return
    void run(async () => {
      await deleteEvent(current.id)
      navigate('/admin/eventos')
    })
  }

  return (
    <form className="card form" onSubmit={onSubmit}>
      <h1>{current ? 'Editar evento' : 'Novo evento'}</h1>
      <label>
        Nome do evento
        <input name="title" defaultValue={current?.title} placeholder="Batizado e troca de cordas" required />
      </label>
      <div className="grid-2">
        <label>
          Início
          <input name="starts_at" type="datetime-local" defaultValue={toLocalInput(current?.starts_at ?? null)} required />
        </label>
        <label>
          Término (opcional)
          <input name="ends_at" type="datetime-local" defaultValue={toLocalInput(current?.ends_at ?? null)} />
        </label>
      </div>
      <label>
        Local
        <input name="location_name" defaultValue={current?.location_name} placeholder="Sede do grupo, praça, escola…" />
      </label>
      <label>
        Endereço
        <input name="address" defaultValue={current?.address} placeholder="Rua, número - bairro, cidade" />
      </label>
      <label>
        Informações
        <textarea name="description" rows={5} defaultValue={current?.description} placeholder="Programação, convidados, valores, o que levar…" />
      </label>

      {error && <p className="error">{error}</p>}
      <div className="row-actions">
        <button disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
        <button type="button" className="secondary" onClick={() => navigate('/admin/eventos')}>Cancelar</button>
        {current && <button type="button" className="danger" onClick={onDelete} disabled={busy}>Excluir</button>}
      </div>
    </form>
  )
}
