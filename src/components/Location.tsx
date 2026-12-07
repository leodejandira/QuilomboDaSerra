import type { SettingsRow } from '../lib/database.types'
import { fullAddress, mapEmbedUrl, mapLink } from '../lib/social'
import { Icon } from './Icon'

export function Location({ settings }: { settings: SettingsRow }) {
  const query = [settings.address, settings.cep, settings.city].filter(Boolean).join(', ')

  return (
    <div className="location">
      <div>
        <p className="location__address">
          <Icon name="pin" />
          <span>
            <strong>{fullAddress(settings)}</strong>
            {settings.address_note && <><br />{settings.address_note}</>}
            {settings.cep && <><br />CEP {settings.cep}</>}
          </span>
        </p>
        <a className="button secondary" href={mapLink(query)} target="_blank" rel="noreferrer">
          Como chegar
        </a>
      </div>
      <iframe
        className="map"
        title="Mapa do Espaço Cultura no Beco"
        src={mapEmbedUrl(query)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  )
}
