import { useState, type FormEvent } from 'react'
import { getSettings, OG_IMAGE_PATH, replaceOgImage, replaceSiteImage, saveSettings } from '../../api/content'
import { useAction } from '../../hooks/useAction'
import { useAsync } from '../../hooks/useAsync'
import type { SettingsRow } from '../../lib/database.types'
import { SDGS } from '../../lib/sdg'
import { facadeUrl, logoUrl } from '../../lib/site'
import { mediaUrl } from '../../lib/supabase'
import { ListEditor } from './ListEditor'

const SECTIONS = [
  ['textos', 'Textos'],
  ['imagens', 'Imagens'],
  ['impact', 'Números'],
  ['value', 'Valores'],
  ['axis', 'Eixos'],
  ['activity', 'Atividades'],
  ['partner', 'Parceiros'],
  ['timeline', 'Linha do tempo'],
  ['ods', 'ODS'],
] as const

const IMAGE_TYPES = 'image/jpeg,image/png,image/webp'

function TextsForm({ settings, onSaved }: { settings: SettingsRow; onSaved: (s: SettingsRow) => void }) {
  const { busy, error, run } = useAction()
  const [saved, setSaved] = useState(false)

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (name: string) => String(form.get(name) ?? '').trim()
    setSaved(false)
    void run(async () => {
      onSaved(
        await saveSettings({
          about_intro: text('about_intro'),
          mission: text('mission'),
          vision: text('vision'),
          history: String(form.get('history') ?? ''),
          motto: text('motto'),
          legal_name: text('legal_name'),
          cnpj: text('cnpj'),
          culture_point_text: text('culture_point_text'),
          culture_point_id: text('culture_point_id'),
          culture_point_date: text('culture_point_date'),
        }),
      )
      setSaved(true)
    })
  }

  return (
    <form className="card form" id="textos" onSubmit={onSubmit}>
      <h2>Textos</h2>
      <label>Apresentação da página “O Espaço”<textarea name="about_intro" rows={2} defaultValue={settings.about_intro} /></label>
      <label>Missão<textarea name="mission" rows={3} defaultValue={settings.mission} /></label>
      <label>Visão<textarea name="vision" rows={3} defaultValue={settings.vision} /></label>
      <label>
        Nossa história
        <textarea name="history" rows={10} defaultValue={settings.history} />
        <small className="muted">
          Linha em branco separa parágrafos · <code>## Título</code> · <code>- item</code> · <code>**negrito**</code>
        </small>
      </label>
      <label>Lema (rodapé)<input name="motto" defaultValue={settings.motto} /></label>
      <fieldset>
        <legend>Dados da organização</legend>
        <div className="grid-2">
          <label>Razão social<input name="legal_name" defaultValue={settings.legal_name} /></label>
          <label>CNPJ<input name="cnpj" defaultValue={settings.cnpj} /></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Ponto de Cultura</legend>
        <label>Texto da certificação<textarea name="culture_point_text" rows={2} defaultValue={settings.culture_point_text} /></label>
        <div className="grid-2">
          <label>ID<input name="culture_point_id" defaultValue={settings.culture_point_id} /></label>
          <label>Data da certificação<input name="culture_point_date" defaultValue={settings.culture_point_date} placeholder="25/06/2024" /></label>
        </div>
        <small className="muted">Deixe o texto vazio para esconder o bloco do Ponto de Cultura.</small>
      </fieldset>
      {error && <p className="error">{error}</p>}
      {saved && <p className="success">Textos salvos.</p>}
      <button disabled={busy}>{busy ? 'Salvando…' : 'Salvar textos'}</button>
    </form>
  )
}

function ImagesForm({ settings, reload }: { settings: SettingsRow; reload: () => Promise<void> }) {
  const { busy, error, run } = useAction()
  const [ogVersion, setOgVersion] = useState(() => Date.now())

  function onFile(field: 'logo_path' | 'facade_path', file: File | undefined) {
    if (!file) return
    void run(async () => {
      await replaceSiteImage(field, file, settings[field])
      await reload()
    })
  }

  function onReset(field: 'logo_path' | 'facade_path') {
    if (!window.confirm('Voltar para a imagem padrão do site?')) return
    void run(async () => {
      await replaceSiteImage(field, null, settings[field])
      await reload()
    })
  }

  function onOg(file: File | undefined) {
    if (!file) return
    void run(async () => {
      await replaceOgImage(file)
      setOgVersion(Date.now())
    })
  }

  return (
    <section className="card" id="imagens">
      <h2>Imagens</h2>
      {error && <p className="error">{error}</p>}
      <div className="image-fields">
        <figure>
          <img className="image-fields__logo" src={logoUrl(settings)} alt="" />
          <figcaption>
            <strong>Logo</strong>
            <span className="muted small">Cabeçalho, rodapé e capas sem foto. PNG quadrado com fundo transparente.</span>
            <input type="file" accept={IMAGE_TYPES} disabled={busy} onChange={(e) => onFile('logo_path', e.target.files?.[0])} />
            {settings.logo_path && <button className="link" onClick={() => onReset('logo_path')}>Voltar ao padrão</button>}
          </figcaption>
        </figure>
        <figure>
          <img src={facadeUrl(settings)} alt="" />
          <figcaption>
            <strong>Fachada</strong>
            <span className="muted small">Aparece no topo da página inicial quando não há fotos na aba Fotos.</span>
            <input type="file" accept={IMAGE_TYPES} disabled={busy} onChange={(e) => onFile('facade_path', e.target.files?.[0])} />
            {settings.facade_path && <button className="link" onClick={() => onReset('facade_path')}>Voltar ao padrão</button>}
          </figcaption>
        </figure>
        <figure>
          <img src={`${mediaUrl(OG_IMAGE_PATH)}?v=${ogVersion}`} alt="" />
          <figcaption>
            <strong>Prévia de links (WhatsApp, Instagram)</strong>
            <span className="muted small">
              Imagem de 1200 × 630 px em JPEG. O WhatsApp guarda a prévia antiga por alguns dias.
            </span>
            <input type="file" accept="image/jpeg,image/png" disabled={busy} onChange={(e) => onOg(e.target.files?.[0])} />
          </figcaption>
        </figure>
      </div>
      {busy && <p className="muted">Enviando…</p>}
    </section>
  )
}

function SdgForm({ settings, onSaved }: { settings: SettingsRow; onSaved: (s: SettingsRow) => void }) {
  const { busy, error, run } = useAction()
  const [saved, setSaved] = useState(false)

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const sdgs = new FormData(e.currentTarget).getAll('sdg').map(Number)
    setSaved(false)
    void run(async () => {
      onSaved(await saveSettings({ sdgs }))
      setSaved(true)
    })
  }

  return (
    <form className="card" id="ods" onSubmit={onSubmit}>
      <h2>Objetivos de Desenvolvimento Sustentável</h2>
      <p className="muted small">Marque os ODS relacionados ao trabalho do Espaço. Nenhum marcado esconde a seção.</p>
      <div className="sdg-picker">
        {Object.entries(SDGS).map(([n, { nome, cor }]) => (
          <label key={n} className="check" style={{ borderLeftColor: cor }}>
            <input type="checkbox" name="sdg" value={n} defaultChecked={settings.sdgs.includes(Number(n))} />
            <strong>{n}</strong> {nome}
          </label>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {saved && <p className="success">ODS salvos.</p>}
      <button disabled={busy}>{busy ? 'Salvando…' : 'Salvar ODS'}</button>
    </form>
  )
}

export function InstitutionalAdmin() {
  const settings = useAsync(getSettings)

  if (settings.loading && !settings.data) return <p className="muted">Carregando…</p>
  if (settings.error || !settings.data) return <p className="error">{settings.error}</p>

  const s = settings.data

  return (
    <div className="institutional">
      <h1>Institucional</h1>
      <p className="muted">Textos, imagens e listas que aparecem em Início, O Espaço, Atividades e no rodapé.</p>
      <nav className="subnav">
        {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <TextsForm settings={s} onSaved={settings.setData} />
      <ImagesForm settings={s} reload={settings.reload} />

      <ListEditor
        kind="impact"
        title="Números de impacto"
        hint="Faixa amarela do Início e de O Espaço. Ideal: 4 números."
        fields={[
          { key: 'title', label: 'Número', type: 'text', placeholder: '+2.000' },
          { key: 'body', label: 'Rótulo', type: 'text', placeholder: 'pessoas já beneficiadas' },
        ]}
      />
      <ListEditor
        kind="value"
        title="Valores"
        fields={[
          { key: 'title', label: 'Valor', type: 'text' },
          { key: 'body', label: 'Descrição', type: 'textarea' },
        ]}
      />
      <ListEditor
        kind="axis"
        title="Eixos de atuação"
        hint="Cartões do Início. “Saiba mais” leva para a publicação escolhida."
        fields={[
          { key: 'title', label: 'Eixo', type: 'text' },
          { key: 'body', label: 'Descrição', type: 'textarea' },
          { key: 'link', label: 'Publicação', type: 'post' },
        ]}
      />
      <ListEditor
        kind="activity"
        title="Lista de atividades"
        hint="Etiquetas da página Atividades. Ficam amarelas quando o nome é igual ao de uma atividade com horário."
        fields={[{ key: 'title', label: 'Atividade', type: 'text' }]}
      />
      <ListEditor
        kind="partner"
        title="Parceiros"
        fields={[{ key: 'title', label: 'Parceiro', type: 'text' }]}
      />
      <ListEditor
        kind="timeline"
        title="Linha do tempo"
        hint="Página O Espaço, na ordem abaixo. Marcos em destaque ganham um ponto vermelho."
        fields={[
          { key: 'title', label: 'Data', type: 'text', placeholder: '06/2024' },
          { key: 'body', label: 'Acontecimento', type: 'textarea' },
          { key: 'highlight', label: 'Destaque', type: 'checkbox' },
        ]}
      />

      <SdgForm settings={s} onSaved={settings.setData} />
    </div>
  )
}
