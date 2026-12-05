// Ilustrações próprias, minimalistas, usadas quando a publicação não tem capa.

const INK = '#1d1a16'

function Berimbau() {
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

function Ginga() {
  const figure = (x: number, flip: number) => (
    <g transform={`translate(${x} 0) scale(${flip} 1)`} fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="0" cy="88" r="16" fill={INK} stroke="none" />
      <path d="M-6 112 L 14 172" />
      <path d="M2 128 C 30 120, 46 104, 56 86" />
      <path d="M2 132 C -24 146, -40 150, -56 142" />
      <path d="M14 172 L 48 222 L 44 246" />
      <path d="M14 172 L -30 212 L -58 232" />
    </g>
  )
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Dois capoeiristas na ginga">
      <rect width="400" height="300" fill="#e6efe4" />
      <ellipse cx="200" cy="252" rx="170" ry="14" fill="#1f3d2b" opacity="0.15" />
      {figure(120, 1)}
      {figure(282, -1)}
    </svg>
  )
}

function Roda() {
  const people = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2
    return { x: 200 + Math.cos(a) * 112, y: 150 + Math.sin(a) * 92 }
  })
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Roda de capoeira">
      <rect width="400" height="300" fill="#1f3d2b" />
      <ellipse cx="200" cy="150" rx="112" ry="92" fill="none" stroke="#d9a441" strokeWidth="2" strokeDasharray="4 10" />
      {people.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="11" fill={i % 4 === 0 ? '#b5532c' : '#f1e4c8'} />
      ))}
      <path d="M176 168 C 186 132, 214 132, 224 168" fill="none" stroke="#d9a441" strokeWidth="8" strokeLinecap="round" />
      <circle cx="200" cy="124" r="9" fill="#d9a441" />
    </svg>
  )
}

// O berimbau fica por último: ele já é a arte do topo da página inicial.
const VARIANTS = [Ginga, Roda, Berimbau]

export function Illustration({ index }: { index: number }) {
  const Variant = VARIANTS[index % VARIANTS.length]
  return <Variant />
}

export { Berimbau }
