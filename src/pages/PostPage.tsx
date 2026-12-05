import { Link, useParams } from 'react-router-dom'
import { getPostBySlug, listPosts } from '../api/content'
import { Cover } from '../components/Cover'
import { useAsync } from '../hooks/useAsync'
import { RichText } from '../lib/richtext'
import { NotFound } from './NotFound'

export function PostPage() {
  const { slug = '' } = useParams()
  const post = useAsync(() => getPostBySlug(slug), [slug])
  const all = useAsync(listPosts)

  if (post.loading) return <p className="center muted">Carregando…</p>
  if (post.error) return <p className="center error">{post.error}</p>
  if (!post.data) return <NotFound />

  const others = (all.data ?? []).filter((p) => p.id !== post.data!.id)

  return (
    <article className="container narrow section">
      <Link to="/" className="muted">← Início</Link>
      <h1 className="post__title">{post.data.title}</h1>
      <p className="post__summary">{post.data.summary}</p>
      <Cover post={post.data} />
      <RichText source={post.data.body} />

      {others.length > 0 && (
        <aside className="more">
          <h2>Leia também</h2>
          <ul>
            {others.map((p) => (
              <li key={p.id}><Link to={`/publicacoes/${p.slug}`}>{p.title}</Link></li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  )
}
