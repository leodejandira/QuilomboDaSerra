import { useState } from 'react'
import { deleteSignup, getSettings, listSignups, setSignupContacted, type SignupWithClass } from '../../api/content'
import { useAction } from '../../hooks/useAction'
import { useAsync } from '../../hooks/useAsync'
import { formatClock, WEEKDAYS } from '../../lib/dates'

function classLabel(s: SignupWithClass): string {
  if (!s.classes) return 'Ainda não sabe'
  return `${WEEKDAYS[s.classes.weekday]}, ${formatClock(s.classes.start_time)} – ${s.classes.title}`
}

function whatsappLink(s: SignupWithClass, groupName: string): string {
  const n = s.whatsapp.length <= 11 ? `55${s.whatsapp}` : s.whatsapp
  const who = s.guardian_name ? `${s.guardian_name} (responsável por ${s.name})` : s.name
  const text = `Olá, ${who}! Aqui é do ${groupName}. Recebemos sua pré-inscrição pelo site 🙌`
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`
}

/** CSV com ";" (abre direto no Excel em português). */
function downloadCsv(rows: SignupWithClass[]) {
  const header = ['Data', 'Nome', 'Idade', 'Responsável', 'WhatsApp', 'E-mail', 'Atividade', 'Mensagem', 'Contatado']
  const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lines = rows.map((s) =>
    [
      new Date(s.created_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
      s.name,
      s.age,
      s.guardian_name,
      s.whatsapp,
      s.email,
      classLabel(s),
      s.message,
      s.contacted ? 'sim' : 'não',
    ].map(cell).join(';'),
  )
  const blob = new Blob(['﻿' + [header.join(';'), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `pre-inscricoes-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export function SignupsAdmin() {
  const signups = useAsync(listSignups)
  const settings = useAsync(getSettings)
  const groupName = settings.data?.group_name ?? 'Espaço'
  const { busy, error, run } = useAction()
  const [onlyPending, setOnlyPending] = useState(false)

  if (signups.loading && !signups.data) return <p className="muted">Carregando…</p>
  if (signups.error) return <p className="error">{signups.error}</p>

  const all = signups.data ?? []
  const shown = onlyPending ? all.filter((s) => !s.contacted) : all
  const pending = all.filter((s) => !s.contacted).length

  function toggle(s: SignupWithClass) {
    void run(async () => {
      await setSignupContacted(s.id, !s.contacted)
      await signups.reload()
    })
  }

  function remove(s: SignupWithClass) {
    if (!window.confirm(`Excluir a pré-inscrição de ${s.name}? Essa ação não pode ser desfeita.`)) return
    void run(async () => {
      await deleteSignup(s.id)
      await signups.reload()
    })
  }

  return (
    <>
      <div className="section__head">
        <h1>Pré-inscrições</h1>
        <button className="secondary" onClick={() => downloadCsv(all)} disabled={!all.length}>Baixar planilha (CSV)</button>
      </div>
      <p className="muted">
        {all.length} no total · {pending} aguardando contato
      </p>
      <label className="check">
        <input type="checkbox" checked={onlyPending} onChange={(e) => setOnlyPending(e.target.checked)} /> Mostrar só quem
        ainda não foi contatado
      </label>
      {error && <p className="error">{error}</p>}

      <ul className="list">
        {shown.map((s) => (
          <li key={s.id} className={s.contacted ? 'card signup done' : 'card signup'}>
            <div className="grow">
              <h3>
                {s.name}
                {s.age !== null && <span className="muted small"> · {s.age} anos</span>}
                {s.contacted && <span className="badge">Contatado</span>}
              </h3>
              {s.guardian_name && <p className="small">Responsável: {s.guardian_name}</p>}
              <p className="muted small">
                {classLabel(s)} · enviado em {new Date(s.created_at).toLocaleDateString('pt-BR')}
                {s.email && <> · {s.email}</>}
              </p>
              {s.message && <p className="signup__message">“{s.message}”</p>}
            </div>
            <div className="row-actions">
              <a className="button" href={whatsappLink(s, groupName)} target="_blank" rel="noreferrer">WhatsApp</a>
              <button className="secondary" onClick={() => toggle(s)} disabled={busy}>
                {s.contacted ? 'Desmarcar' : 'Marcar contatado'}
              </button>
              <button className="danger" onClick={() => remove(s)} disabled={busy}>Excluir</button>
            </div>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="muted">Nenhuma pré-inscrição {onlyPending ? 'pendente' : 'ainda'}.</p>}
    </>
  )
}
