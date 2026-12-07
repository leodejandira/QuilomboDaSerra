import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { createSignup, listClasses } from '../api/content'
import { useSettings } from '../components/Layout'
import { useAction } from '../hooks/useAction'
import { useAsync } from '../hooks/useAsync'
import { formatClock, WEEKDAYS } from '../lib/dates'
import { socialLinks } from '../lib/social'

export function SignupPage() {
  const settings = useSettings()
  const classes = useAsync(listClasses)
  const { busy, error, run } = useAction()
  const [sent, setSent] = useState(false)
  const [age, setAge] = useState('')

  const isMinor = age !== '' && Number(age) < 18
  const whatsapp = socialLinks(settings).find((l) => l.icon === 'whatsapp')

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    if (form.get('website')) return // campo-armadilha: só robôs preenchem
    const text = (name: string) => String(form.get(name) ?? '').trim()
    const phone = text('whatsapp').replace(/\D/g, '')

    void run(async () => {
      if (phone.length < 10 || phone.length > 11) throw new Error('Informe o WhatsApp com DDD (10 ou 11 dígitos).')
      await createSignup({
        name: text('name'),
        age: age === '' ? null : Number(age),
        whatsapp: phone,
        email: text('email') || null,
        guardian_name: isMinor ? text('guardian_name') : null,
        class_id: text('class_id') || null,
        message: text('message'),
        consent: form.has('consent'),
      })
      setSent(true)
    })
  }

  if (sent) {
    return (
      <section className="container section narrow center">
        <h1>Pré-inscrição enviada! 🎉</h1>
        <p>O {settings.group_name} vai entrar em contato pelo WhatsApp informado.</p>
        <div className="hero__actions" style={{ justifyContent: 'center' }}>
          {whatsapp && <a className="button" href={whatsapp.href} target="_blank" rel="noreferrer">Falar agora no WhatsApp</a>}
          <Link className="button secondary" to="/atividades">Ver atividades</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="container section">
      <form className="card form" onSubmit={onSubmit}>
        <h1>Pré-inscrição</h1>
        <p className="muted">Preencha e a gente entra em contato. As atividades são gratuitas e não precisa de experiência!</p>

        <label>
          Nome completo
          <input name="name" autoComplete="name" required minLength={2} maxLength={120} />
        </label>
        <div className="grid-2">
          <label>
            Idade
            <input name="age" type="number" min={3} max={100} value={age} onChange={(e) => setAge(e.target.value)} required />
          </label>
          <label>
            WhatsApp (com DDD)
            <input name="whatsapp" type="tel" inputMode="numeric" autoComplete="tel" placeholder="11 91234-5678" required />
          </label>
        </div>
        {isMinor && (
          <label>
            Nome do responsável
            <input name="guardian_name" required maxLength={120} />
            <small className="muted">Para menores de 18 anos, o contato será feito com o responsável.</small>
          </label>
        )}
        <label>
          E-mail (opcional)
          <input name="email" type="email" autoComplete="email" maxLength={200} />
        </label>
        <label>
          Atividade de interesse
          <select name="class_id" defaultValue="">
            <option value="">Ainda não sei</option>
            {classes.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {WEEKDAYS[c.weekday]}, {formatClock(c.start_time)} – {c.title}
                {c.audience ? ` (${c.audience})` : ''}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mensagem (opcional)
          <textarea name="message" rows={3} maxLength={1000} placeholder="Já praticou capoeira? Alguma dúvida?" />
        </label>

        {/* Campo-armadilha contra robôs: invisível para pessoas. */}
        <input name="website" tabIndex={-1} autoComplete="off" className="honeypot" aria-hidden="true" />

        <label className="check">
          <input type="checkbox" name="consent" required />
          Autorizo o {settings.group_name} a usar estes dados para entrar em contato sobre as atividades.
        </label>

        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? 'Enviando…' : 'Enviar pré-inscrição'}</button>
      </form>
    </section>
  )
}
