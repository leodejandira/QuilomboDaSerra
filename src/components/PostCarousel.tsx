import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { PostRow } from '../lib/database.types'
import { Cover } from './Cover'

const INTERVAL_MS = 7000

export function PostCarousel({ posts }: { posts: PostRow[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || posts.length < 2) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % posts.length), INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [paused, posts.length])

  if (!posts.length) return null
  const go = (delta: number) => setIndex((i) => (i + delta + posts.length) % posts.length)

  return (
    <section
      className="carousel"
      aria-roledescription="carrossel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="carousel__track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {posts.map((post, i) => (
          <article key={post.id} className="slide" aria-hidden={i !== index}>
            <Cover post={post} />
            <div className="slide__text">
              <h2>{post.title}</h2>
              <p>{post.summary}</p>
              <Link className="button" to={`/publicacoes/${post.slug}`} tabIndex={i === index ? 0 : -1}>
                Ler mais
              </Link>
            </div>
          </article>
        ))}
      </div>

      {posts.length > 1 && (
        <div className="carousel__controls">
          <button className="round" onClick={() => go(-1)} aria-label="Anterior">‹</button>
          <div className="carousel__dots">
            {posts.map((post, i) => (
              <button
                key={post.id}
                className={i === index ? 'dot active' : 'dot'}
                onClick={() => setIndex(i)}
                aria-label={post.title}
              />
            ))}
          </div>
          <button className="round" onClick={() => go(1)} aria-label="Próxima">›</button>
        </div>
      )}
    </section>
  )
}
