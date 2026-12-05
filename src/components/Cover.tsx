import type { PostRow } from '../lib/database.types'
import { mediaUrl } from '../lib/supabase'
import { Illustration } from './Illustration'

export function Cover({ post }: { post: PostRow }) {
  return (
    <div className="cover">
      {post.cover_path ? <img src={mediaUrl(post.cover_path)} alt="" /> : <Illustration index={post.position} />}
    </div>
  )
}
