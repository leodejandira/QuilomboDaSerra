import { useEffect, useState } from 'react'
import { listPhotos } from '../api/content'
import { useAsync } from '../hooks/useAsync'
import { mediaUrl } from '../lib/supabase'

export function GalleryPage() {
  const photos = useAsync(listPhotos)
  const [open, setOpen] = useState<number | null>(null)
  const list = photos.data ?? []

  // Teclado na foto ampliada: ← → navegam, Esc fecha.
  useEffect(() => {
    if (open === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i! + 1) % list.length)
      if (e.key === 'ArrowLeft') setOpen((i) => (i! - 1 + list.length) % list.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, list.length])

  if (photos.loading) return <p className="center muted">Carregando…</p>
  if (photos.error) return <p className="center error">{photos.error}</p>

  const current = open === null ? null : list[open]

  return (
    <section className="container section">
      <h1>Galeria</h1>
      <p className="muted">Rodas, batizados e encontros do grupo.</p>

      {!list.length && <p className="muted">As fotos do grupo vão aparecer aqui em breve.</p>}

      <div className="gallery">
        {list.map((photo, i) => (
          <button key={photo.id} className="gallery__item" onClick={() => setOpen(i)} aria-label={photo.caption || `Foto ${i + 1}`}>
            <img src={mediaUrl(photo.path)} alt={photo.caption} loading="lazy" />
          </button>
        ))}
      </div>

      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={mediaUrl(current.path)} alt={current.caption} />
            {current.caption && <figcaption>{current.caption}</figcaption>}
          </figure>
          <button className="round lightbox__close" onClick={() => setOpen(null)} aria-label="Fechar">×</button>
        </div>
      )}
    </section>
  )
}
