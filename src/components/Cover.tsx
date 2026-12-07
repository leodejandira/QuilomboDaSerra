import type { PostRow } from '../lib/database.types'
import { DEFAULT_LOGO, logoUrl, type SiteData } from '../lib/site'
import { mediaUrl } from '../lib/supabase'
import { useOutletContext } from 'react-router-dom'

/** Capa da publicação; sem capa, mostra o selo do Espaço. */
export function Cover({ post }: { post: PostRow }) {
  const site = useOutletContext<SiteData | undefined>()
  const logo = site ? logoUrl(site.settings) : DEFAULT_LOGO
  return (
    <div className="cover">
      {post.cover_path ? (
        <img src={mediaUrl(post.cover_path)} alt="" loading="lazy" />
      ) : (
        <div className="cover__fallback"><img src={logo} alt="" /></div>
      )}
    </div>
  )
}
