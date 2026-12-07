import { useState, type FormEvent } from 'react'
import { getSettings, saveSettings } from '../../api/content'
import { useAction } from '../../hooks/useAction'
import { useAsync } from '../../hooks/useAsync'

export function SettingsForm() {
  const settings = useAsync(getSettings)
  const { busy, error, run } = useAction()
  const [saved, setSaved] = useState(false)

  if (settings.loading) return <p className="muted">Carregando…</p>
  if (settings.error || !settings.data) return <p className="error">{settings.error}</p>

  const s = settings.data

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (name: string) => String(form.get(name)).trim()
    const optional = (name: string) => text(name) || null
    setSaved(false)

    void run(async () => {
      settings.setData(
        await saveSettings({
          group_name: text('group_name'),
          tagline: text('tagline'),
          address: text('address'),
          address_note: text('address_note'),
          city: text('city'),
          cep: text('cep'),
          whatsapp: text('whatsapp').replace(/\D/g, '') || null,
          instagram: optional('instagram'),
          facebook: optional('facebook'),
          youtube: optional('youtube'),
          email: optional('email'),
        }),
      )
      setSaved(true)
    })
  }

  return (
    <form className="card form" onSubmit={onSubmit}>
      <h1>Informações e redes sociais</h1>

      <fieldset>
        <legend>Grupo</legend>
        <label>Nome<input name="group_name" defaultValue={s.group_name} required /></label>
        <label>Frase de apresentação<input name="tagline" defaultValue={s.tagline} /></label>
      </fieldset>

      <fieldset>
        <legend>Endereço do Espaço</legend>
        <label>Rua e número<input name="address" defaultValue={s.address} /></label>
        <label>Observação<input name="address_note" defaultValue={s.address_note} placeholder="Bairro, referência…" /></label>
        <div className="grid-2">
          <label>Cidade<input name="city" defaultValue={s.city} /></label>
          <label>CEP<input name="cep" defaultValue={s.cep} /></label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Redes sociais</legend>
        <p className="muted small">Só aparecem no site os campos preenchidos.</p>
        <label>Instagram<input name="instagram" defaultValue={s.instagram ?? ''} placeholder="@usuario ou link" /></label>
        <label>WhatsApp (com DDD)<input name="whatsapp" type="tel" inputMode="numeric" defaultValue={s.whatsapp ?? ''} /></label>
        <label>Facebook<input name="facebook" defaultValue={s.facebook ?? ''} placeholder="página ou link" /></label>
        <label>YouTube<input name="youtube" defaultValue={s.youtube ?? ''} placeholder="@canal ou link" /></label>
        <label>E-mail<input name="email" type="email" defaultValue={s.email ?? ''} /></label>
      </fieldset>

      {error && <p className="error">{error}</p>}
      {saved && <p className="success">Informações salvas.</p>}
      <button disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
    </form>
  )
}
