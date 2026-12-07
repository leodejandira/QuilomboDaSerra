import type { FormEvent } from 'react'
import { deletePhoto, listPhotos, updatePhoto, uploadPhotos } from '../../api/content'
import { useAction } from '../../hooks/useAction'
import { useAsync } from '../../hooks/useAsync'
import type { PhotoRow } from '../../lib/database.types'
import { mediaUrl } from '../../lib/supabase'

export function PhotosAdmin() {
  const photos = useAsync(listPhotos)
  const { busy, error, run } = useAction()
  const list = photos.data ?? []

  function onUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const files = (new FormData(form).getAll('files') as File[]).filter((f) => f.size > 0)
    if (!files.length) return
    void run(async () => {
      const next = list.length ? Math.max(...list.map((p) => p.position)) + 1 : 0
      await uploadPhotos(files, next)
      form.reset()
      await photos.reload()
    })
  }

  function onCaption(e: FormEvent<HTMLFormElement>, photo: PhotoRow) {
    e.preventDefault()
    const caption = String(new FormData(e.currentTarget).get('caption')).trim()
    void run(() => updatePhoto(photo.id, { caption }))
  }

  /** Troca a posição com a vizinha. */
  function move(i: number, delta: number) {
    const a = list[i]
    const b = list[i + delta]
    if (!b) return
    void run(async () => {
      await updatePhoto(a.id, { position: b.position })
      await updatePhoto(b.id, { position: a.position === b.position ? a.position + delta : a.position })
      await photos.reload()
    })
  }

  function onDelete(photo: PhotoRow) {
    if (!window.confirm('Excluir esta foto? Essa ação não pode ser desfeita.')) return
    void run(async () => {
      await deletePhoto(photo)
      await photos.reload()
    })
  }

  if (photos.loading && !photos.data) return <p className="muted">Carregando…</p>
  if (photos.error) return <p className="error">{photos.error}</p>

  return (
    <>
      <h1>Fotos</h1>
      <p className="muted">
        As 5 primeiras fotos passam no topo da página inicial, então deixe fotos na horizontal no começo da lista.
        Todas aparecem na Galeria. Tenha autorização de quem aparece nelas, principalmente das crianças.
      </p>

      <form className="card upload" onSubmit={onUpload}>
        <input name="files" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
        <button disabled={busy}>{busy ? 'Enviando…' : 'Enviar fotos'}</button>
      </form>

      {error && <p className="error">{error}</p>}
      {!list.length && <p className="muted">Nenhuma foto ainda. Sem fotos, o topo do site mostra a foto da fachada.</p>}

      <div className="photo-admin">
        {list.map((photo, i) => (
          <div key={photo.id} className="card photo-admin__item">
            <img src={mediaUrl(photo.path)} alt="" />
            <form onSubmit={(e) => onCaption(e, photo)} className="photo-admin__caption">
              <input name="caption" defaultValue={photo.caption} placeholder="Legenda (opcional)" maxLength={200} />
              <button className="secondary" disabled={busy}>Salvar</button>
            </form>
            <div className="row-actions">
              <button className="round" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="Mover para antes">↑</button>
              <button className="round" onClick={() => move(i, 1)} disabled={busy || i === list.length - 1} aria-label="Mover para depois">↓</button>
              <button className="danger" onClick={() => onDelete(photo)} disabled={busy}>Excluir</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
