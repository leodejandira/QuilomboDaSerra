import type { SettingsRow } from './database.types'

export type SocialLink = { label: string; href: string; icon: 'instagram' | 'whatsapp' | 'facebook' | 'youtube' | 'email' }

const handle = (value: string) => value.trim().replace(/^@/, '')
const isUrl = (value: string) => /^https?:\/\//.test(value)

/** Só retorna as redes preenchidas no painel. */
export function socialLinks(s: SettingsRow): SocialLink[] {
  const links: SocialLink[] = []
  if (s.instagram) {
    links.push({ label: 'Instagram', icon: 'instagram', href: isUrl(s.instagram) ? s.instagram : `https://instagram.com/${handle(s.instagram)}` })
  }
  if (s.whatsapp) {
    const n = s.whatsapp.length <= 11 ? `55${s.whatsapp}` : s.whatsapp
    links.push({ label: 'WhatsApp', icon: 'whatsapp', href: `https://wa.me/${n}` })
  }
  if (s.facebook) {
    links.push({ label: 'Facebook', icon: 'facebook', href: isUrl(s.facebook) ? s.facebook : `https://facebook.com/${handle(s.facebook)}` })
  }
  if (s.youtube) {
    links.push({ label: 'YouTube', icon: 'youtube', href: isUrl(s.youtube) ? s.youtube : `https://youtube.com/@${handle(s.youtube)}` })
  }
  if (s.email) links.push({ label: 'E-mail', icon: 'email', href: gmailComposeUrl(s.email) })
  return links
}

/**
 * Abre a tela de escrever e-mail do Gmail com o destinatário preenchido.
 * Funciona mesmo sem app de e-mail configurado (o mailto: falha nesse caso).
 * O rodapé mantém o mailto: para quem não usa Gmail.
 */
export function gmailComposeUrl(email: string, subject = 'Contato pelo site'): string {
  return `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(email.trim())}&su=${encodeURIComponent(subject)}`
}

export function fullAddress(s: SettingsRow): string {
  return [s.address, s.city].filter(Boolean).join(' - ')
}

/** Mapa embutido sem chave de API. */
export function mapEmbedUrl(query: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`
}

export function mapLink(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
