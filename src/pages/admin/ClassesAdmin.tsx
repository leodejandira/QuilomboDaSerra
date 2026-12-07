import type { FormEvent } from 'react'
import { deleteClass, listClasses, saveClass } from '../../api/content'
import { useAction } from '../../hooks/useAction'
import { useAsync } from '../../hooks/useAsync'
import { WEEKDAYS } from '../../lib/dates'
import type { ClassRow } from '../../lib/database.types'

function readClass(form: FormData) {
  return {
    weekday: Number(form.get('weekday')),
    start_time: String(form.get('start_time')),
    end_time: String(form.get('end_time')),
    title: String(form.get('title')).trim() || 'Atividade',
    audience: String(form.get('audience')).trim(),
  }
}

function ClassFields({ value }: { value?: ClassRow }) {
  return (
    <>
      <select name="weekday" defaultValue={value?.weekday ?? 6} aria-label="Dia">
        {WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
      </select>
      <input name="start_time" type="time" defaultValue={value?.start_time.slice(0, 5) ?? '10:00'} required aria-label="Início" />
      <input name="end_time" type="time" defaultValue={value?.end_time.slice(0, 5) ?? '11:00'} required aria-label="Fim" />
      <input name="title" defaultValue={value?.title ?? ''} placeholder="Atividade (ex.: Capoeira Angola)" aria-label="Atividade" />
      <input name="audience" defaultValue={value?.audience} placeholder="Público / professor(a)" aria-label="Público" />
    </>
  )
}

export function ClassesAdmin() {
  const classes = useAsync(listClasses)
  const { busy, error, run } = useAction()

  function onSave(e: FormEvent<HTMLFormElement>, id?: string) {
    e.preventDefault()
    const form = e.currentTarget
    void run(async () => {
      await saveClass(readClass(new FormData(form)), id)
      if (!id) form.reset()
      await classes.reload()
    })
  }

  function onDelete(c: ClassRow) {
    if (!window.confirm(`Excluir a atividade de ${WEEKDAYS[c.weekday]} às ${c.start_time.slice(0, 5)}?`)) return
    void run(async () => {
      await deleteClass(c.id)
      await classes.reload()
    })
  }

  if (classes.loading && !classes.data) return <p className="muted">Carregando…</p>
  if (classes.error) return <p className="error">{classes.error}</p>

  return (
    <>
      <h1>Atividades e horários</h1>
      <p className="muted">Cada linha é uma atividade semanal: aparece em Atividades, na página inicial e na pré-inscrição.</p>
      {error && <p className="error">{error}</p>}

      <div className="card">
        {classes.data?.map((c) => (
          <form key={`${c.id}-${c.start_time}-${c.end_time}`} className="class-row" onSubmit={(e) => onSave(e, c.id)}>
            <ClassFields value={c} />
            <button disabled={busy}>Salvar</button>
            <button type="button" className="danger" onClick={() => onDelete(c)} disabled={busy}>Excluir</button>
          </form>
        ))}
        {!classes.data?.length && <p className="muted">Nenhum horário cadastrado.</p>}
      </div>

      <h2 className="section__title">Adicionar horário</h2>
      <form className="card class-row" onSubmit={(e) => onSave(e)}>
        <ClassFields />
        <button disabled={busy}>Adicionar</button>
      </form>
    </>
  )
}
