import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useItems, useSettings } from '../lib/site'
import { socialLinks } from '../lib/social'

const DONATION_MESSAGE = (group: string) => `Olá! Quero apoiar o ${group} com uma doação 💛`

/** Copia um texto e mostra "copiada" por alguns segundos. */
function useCopy(text: string) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copie a chave Pix:', text)
    }
  }
  return { copied, copy }
}

/** Barra escura da faixa amarela da página inicial: Pix e link para /apoie. */
export function DonateBar() {
  const { donation_pix: pix } = useSettings()
  const { copied, copy } = useCopy(pix)
  return (
    <div className="donate-bar">
      <span className="donate-bar__title">Apoie o Espaço</span>
      {pix && (
        <>
          <span className="donate-bar__label">Pix</span>
          <code>{pix}</code>
          <button type="button" onClick={() => void copy()}>{copied ? 'Chave copiada!' : 'Copiar chave'}</button>
        </>
      )}
      <Link className="donate-bar__more" to="/apoie">{pix ? 'Outras formas de apoiar →' : 'Saiba como apoiar →'}</Link>
    </div>
  )
}

/** Botão que copia a chave Pix. */
function CopyPix({ pix }: { pix: string }) {
  const { copied, copy } = useCopy(pix)

  return (
    <div className="pix">
      <span className="pix__label">Chave Pix</span>
      <code className="pix__key">{pix}</code>
      <button type="button" className="secondary" onClick={() => void copy()}>
        {copied ? 'Copiada!' : 'Copiar chave'}
      </button>
    </div>
  )
}

/** Faixa "Apoie o Espaço": Pix e link quando cadastrados; sempre o contato direto. */
export function Support({ id }: { id?: string }) {
  const s = useSettings()
  const ways = useItems('support')
  const links = socialLinks(s)
  const whatsapp = links.find((l) => l.icon === 'whatsapp')
  const instagram = links.find((l) => l.icon === 'instagram')
  const contact = whatsapp
    ? `${whatsapp.href}?text=${encodeURIComponent(DONATION_MESSAGE(s.group_name))}`
    : instagram?.href

  return (
    <section className="support" id={id}>
      <div className="container support__inner">
        <div className="support__intro">
          <p className="eyebrow">Apoie o Espaço</p>
          <h2>Faça parte dessa história</h2>
          {s.donation_text && <p className="lead">{s.donation_text}</p>}
          <div className="support__actions">
            {s.donation_url && (
              <a className="button" href={s.donation_url} target="_blank" rel="noreferrer">Doar online</a>
            )}
            {contact && (
              <a className={s.donation_url ? 'button secondary' : 'button'} href={contact} target="_blank" rel="noreferrer">
                Quero doar
              </a>
            )}
          </div>
          {s.donation_pix && <CopyPix pix={s.donation_pix} />}
        </div>
        {ways.length > 0 && (
          <ul className="support__ways">
            {ways.map((w) => (
              <li key={w.id}>
                <h3>{w.title}</h3>
                {w.body && <p>{w.body}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
