import type { PostRow } from '../lib/database.types'
import { mediaUrl } from '../lib/supabase'

/** Capa da publicação; sem capa, mostra o selo do Espaço. */
export function Cover({ post }: { post: PostRow }) {
  return (
    <div className="cover">
      {post.cover_path ? (
        <img src={mediaUrl(post.cover_path)} alt="" loading="lazy" />
      ) : (
        <div className="cover__fallback"><img src="/logo.svg" alt="" /></div>
      )}
    </div>
  )
}
