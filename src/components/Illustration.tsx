// Ilustrações usadas quando a publicação não tem capa (arquivos em public/illustrations).

const INK = '#1d1a16'

/** Arte do topo quando ainda não há fotos cadastradas. */
export function Berimbau() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Berimbau">
      <rect width="400" height="300" fill="#f1e4c8" />
      <circle cx="250" cy="120" r="78" fill="#d9a441" />
      <path d="M170 28 C 228 110, 228 190, 170 272" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <line x1="170" y1="28" x2="170" y2="272" stroke={INK} strokeWidth="2" />
      <circle cx="196" cy="226" r="30" fill="#b5532c" />
      <circle cx="196" cy="226" r="11" fill="#f1e4c8" />
      <line x1="170" y1="214" x2="208" y2="214" stroke={INK} strokeWidth="3" />
    </svg>
  )
}

// Na ordem das publicações: história, graduação, associação.
const COVERS = [
  { src: '/illustrations/jogo.webp', alt: 'Dois capoeiristas jogando' },
  { src: '/illustrations/cordao.webp', alt: 'Corda de graduação da capoeira', contain: true },
  { src: '/illustrations/roda.webp', alt: 'Roda de capoeira com o mestre tocando berimbau' },
]

export function Illustration({ index }: { index: number }) {
  const cover = COVERS[index % COVERS.length]
  const className = 'contain' in cover ? 'illustration illustration--contain' : 'illustration'
  return <img className={className} src={cover.src} alt={cover.alt} loading="lazy" />
}
