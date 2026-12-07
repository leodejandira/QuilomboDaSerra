import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SUBTITULO } from '../content/institucional'
import type { PhotoRow, SettingsRow } from '../lib/database.types'
import { mediaUrl } from '../lib/supabase'
import { SocialLinks } from './SocialLinks'

const INTERVAL_MS = 6000
/** Foto da fachada (portfólio), usada enquanto não houver fotos cadastradas. */
const FALLBACK = { id: 'fachada', src: '/img/fachada.webp', caption: 'Fachada do Espaço Cultura no Beco' }

/** Fotos do Espaço em destaque, com a apresentação por cima. */
export function Hero({ settings, photos }: { settings: SettingsRow; photos: PhotoRow[] }) {
  const slides = photos.length
    ? photos.map((p) => ({ id: p.id, src: mediaUrl(p.path), caption: p.caption }))
    : [FALLBACK]
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (slides.length < 2) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [slides.length])

  const current = slides[index % slides.length]

  return (
    <section className="hero hero--photos" aria-roledescription="carrossel">
      {slides.map((slide, i) => (
        <img
          key={slide.id}
          className={i === index ? 'hero__photo active' : 'hero__photo'}
          src={slide.src}
          alt={slide.caption}
          loading={i === 0 ? 'eager' : 'lazy'}
        />
      ))}
      <div className="hero__shade" />
      <div className="container hero__content">
        <p className="eyebrow">Jardim Trianon · Taboão da Serra · desde 2000</p>
        <h1>{settings.group_name}</h1>
        <p className="hero__tagline">{settings.tagline || SUBTITULO}</p>
        <div className="hero__actions">
          <Link className="button" to="/inscricao">Quero participar</Link>
          <Link className="button secondary" to="/atividades">Ver atividades</Link>
        </div>
        <SocialLinks settings={settings} />
      </div>
      {slides.length > 1 && (
        <div className="hero__dots">
          {slides.map((s, i) => (
            <button
              key={s.id}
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
