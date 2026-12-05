import { Link } from 'react-router-dom'
import { listPosts } from '../../api/content'
import { useAsync } from '../../hooks/useAsync'

export function PostsAdmin() {
  const posts = useAsync(listPosts)

  if (posts.loading) return <p className="muted">Carregando…</p>
  if (posts.error) return <p className="error">{posts.error}</p>

  return (
    <>
      <div className="section__head">
        <h1>Publicações</h1>
        <Link className="button" to="/admin/publicacoes/nova">+ Nova publicação</Link>
      </div>
      <p className="muted">Todas as publicações aparecem no carrossel da página inicial, na ordem abaixo.</p>
      <ul className="list">
        {posts.data?.map((p) => (
          <li key={p.id} className="card row">
            <span className="order">{p.position + 1}</span>
            <div className="grow">
              <h3>
                {p.title} {!p.published && <span className="badge">Rascunho</span>}
              </h3>
              <p className="muted small">/publicacoes/{p.slug}</p>
            </div>
            <Link className="button" to={`/admin/publicacoes/${p.id}`}>Editar</Link>
          </li>
        ))}
      </ul>
    </>
  )
}
