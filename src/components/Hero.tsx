import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { PhotoRow, SettingsRow } from '../lib/database.types'
import { mediaUrl } from '../lib/supabase'
import { Berimbau } from './Illustration'
import { SocialLinks } from './SocialLinks'

const INTERVAL_MS = 6000

function Intro({ settings }: { settings: SettingsRow }) {
  return (
    <>
      <p className="eyebrow">Grupo de capoeira</p>
      <h1>{settings.group_name}</h1>
      <p className="hero__tagline">{settings.tagline}</p>
      <div className="hero__actions">
        <Link className="button" to="/inscricao">Quero fazer parte</Link>
        <Link className="button secondary" to="/aulas">Horários das aulas</Link>
      </div>
      <SocialLinks settings={settings} />
    </>
  )
}

/** Fotos da associação em destaque; sem fotos, mostra a arte do berimbau. */
export function Hero({ settings, photos }: { settings: SettingsRow; photos: PhotoRow[] }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (photos.length < 2) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % photos.length), INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [photos.length])

  if (!photos.length) {
    return (
      <section className="hero">
        <div className="container hero__inner">
          <div><Intro settings={settings} /></div>
          <div className="hero__art"><Berimbau /></div>
        </div>
      </section>
    )
  }

  const current = photos[index % photos.length]

  return (
    <section className="hero hero--photos" aria-roledescription="carrossel">
      {photos.map((photo, i) => (
        <img
          key={photo.id}
          className={i === index ? 'hero__photo active' : 'hero__photo'}
          src={mediaUrl(photo.path)}
          alt={photo.caption}
          loading={i === 0 ? 'eager' : 'lazy'}
        />
      ))}
      <div className="hero__shade" />
      <div className="container hero__content">
        <Intro settings={settings} />
      </div>
      {photos.length > 1 && (
        <div className="hero__dots">
          {photos.map((p, i) => (
            <button
              key={p.id}
              className={i === index ? 'dot active' : 'dot'}
              onClick={() => setIndex(i)}
              aria-label={`Foto ${i + 1}`}
            />
          ))}
        </div>
      )}
      {current.caption && <p className="hero__caption">{current.caption}</p>}
    </section>
  )
}
