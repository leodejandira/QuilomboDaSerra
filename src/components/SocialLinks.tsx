import type { SettingsRow } from '../lib/database.types'
import { socialLinks } from '../lib/social'
import { Icon } from './Icon'

export function SocialLinks({ settings }: { settings: SettingsRow }) {
  const links = socialLinks(settings)
  if (!links.length) return null

  return (
    <ul className="social">
      {links.map((link) => (
        <li key={link.icon}>
          <a href={link.href} target="_blank" rel="noreferrer">
            <Icon name={link.icon} />
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
