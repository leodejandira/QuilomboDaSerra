import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { deletePost, getPost, listPosts, removeMedia, savePost, setPostCover, uploadCover } from '../../api/content'
import { useAction } from '../../hooks/useAction'
import { useAsync } from '../../hooks/useAsync'
import type { PostRow } from '../../lib/database.types'
import { mediaUrl } from '../../lib/supabase'

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function PostForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const post = useAsync<PostRow | null>(() => (id ? getPost(id) : Promise.resolve(null)), [id])
  const { busy, error, run } = useAction()

  if (post.loading) return <p className="muted">Carregando…</p>
  if (post.error) return <p className="error">{post.error}</p>

  const current = post.data

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const title = String(form.get('title')).trim()
    const file = form.get('cover') as File

    void run(async () => {
      let cover_path = current?.cover_path ?? null
      if (file.size > 0) {
        const uploaded = await uploadCover(file)
        if (cover_path) await removeMedia(cover_path)
        cover_path = uploaded
      }
      const position = current?.position ?? (await listPosts()).length
      await savePost(
        {
          title,
          slug: current?.slug ?? slugify(title),
          summary: String(form.get('summary')).trim(),
          body: String(form.get('body')),
          published: form.has('published'),
          position,
          cover_path,
        },
        current?.id,
      )
      navigate('/admin/publicacoes')
    })
  }

  function onRemoveCover() {
    if (!current?.cover_path) return
    void run(async () => {
      await removeMedia(current.cover_path!)
      await setPostCover(current.id, null)
      await post.reload()
    })
  }

  function onDelete() {
    if (!current || !window.confirm(`Excluir "${current.title}"? Essa ação não pode ser desfeita.`)) return
    void run(async () => {
      await deletePost(current)
      navigate('/admin/publicacoes')
    })
  }

  return (
    <form className="card form" onSubmit={onSubmit}>
      <h1>{current ? 'Editar publicação' : 'Nova publicação'}</h1>
      <label>
        Título
        <input name="title" defaultValue={current?.title} required />
      </label>
      <label>
        Resumo (aparece no carrossel)
        <input name="summary" defaultValue={current?.summary} maxLength={160} />
      </label>
      <label>
        Texto
        <textarea name="body" rows={16} defaultValue={current?.body} />
        <small className="muted">
          Linha em branco separa parágrafos · <code>## Título</code> cria um subtítulo · <code>- item</code> cria uma
          lista · <code>**texto**</code> deixa em negrito
        </small>
      </label>

      <div className="cover-field">
        {current?.cover_path ? (
          <>
            <img src={mediaUrl(current.cover_path)} alt="" />
            <button type="button" className="secondary" onClick={onRemoveCover} disabled={busy}>Remover capa</button>
          </>
        ) : (
          <p className="muted small">Sem capa: o site usa uma ilustração padrão.</p>
        )}
        <label>
          {current?.cover_path ? 'Trocar capa' : 'Enviar capa'}
          <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" />
        </label>
      </div>

      <label className="check">
        <input type="checkbox" name="published" defaultChecked={current?.published ?? true} /> Publicada
      </label>

      {error && <p className="error">{error}</p>}
      <div className="row-actions">
        <button disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
        <button type="button" className="secondary" onClick={() => navigate('/admin/publicacoes')}>Cancelar</button>
        {current && <button type="button" className="danger" onClick={onDelete} disabled={busy}>Excluir</button>}
      </div>
    </form>
  )
}
