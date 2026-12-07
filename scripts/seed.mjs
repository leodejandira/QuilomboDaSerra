// Carrega o conteúdo de supabase/seed/ usando uma conta admin.
//
//   SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... node --env-file=.env scripts/seed.mjs [--reset]
//
// --reset apaga publicações, atividades, eventos, fotos e listas institucionais (e seus arquivos) antes de carregar.
// Pré-inscrições nunca são apagadas.
import { createClient } from '@supabase/supabase-js'
import { readFile, readdir } from 'node:fs/promises'

const seedDir = new URL('../supabase/seed/', import.meta.url)
const BUCKET = 'media'
const OG_IMAGE_PATH = 'site/og-image'
const RESET = process.argv.includes('--reset')
const { VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env

const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } })

function must({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

const read = (path) => readFile(new URL(path, seedDir))
const contentType = (file) => (file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg')

async function upload(folder, file, bytes) {
  const path = `${folder}/${Date.now()}-${file}`
  must(await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: contentType(file) }))
  return path
}

/** "chave: valor" até a linha "---"; o resto é o corpo. */
function parsePost(text) {
  const [head, ...rest] = text.split(/^---$/m)
  const meta = Object.fromEntries(
    head.trim().split('\n').map((line) => {
      const i = line.indexOf(':')
      return [line.slice(0, i).trim(), line.slice(i + 1).trim()]
    }),
  )
  return { ...meta, body: rest.join('---').trim() }
}

async function reset() {
  const posts = must(await supabase.from('posts').select('id, cover_path'))
  const photos = must(await supabase.from('photos').select('id, path'))
  const files = [...posts.map((p) => p.cover_path), ...photos.map((p) => p.path)].filter(Boolean)
  if (files.length) must(await supabase.storage.from(BUCKET).remove(files))
  for (const table of ['posts', 'photos', 'events', 'classes', 'institutional_items']) {
    must(await supabase.from(table).delete().not('id', 'is', null))
  }
  console.log(`✓ conteúdo anterior removido (${files.length} arquivos)`)
}

must(await supabase.auth.signInWithPassword({ email: SEED_ADMIN_EMAIL, password: SEED_ADMIN_PASSWORD }))
if (RESET) await reset()

const data = JSON.parse(await read('data.json'))
const institutional = JSON.parse(await read('institutional.json'))
must(await supabase.from('settings').upsert({ id: 1, ...data.settings, ...institutional.settings }))
console.log('✓ informações e textos institucionais')

if (!must(await supabase.from('institutional_items').select('id').limit(1)).length) {
  must(await supabase.from('institutional_items').insert(institutional.items))
  console.log(`✓ ${institutional.items.length} itens institucionais`)
}

// Prévia de links: caminho fixo, referenciado no index.html.
must(await supabase.storage.from(BUCKET).upload(OG_IMAGE_PATH, await read('site/og-image.jpg'), { contentType: 'image/jpeg', upsert: true }))
console.log('✓ imagem de prévia de links')

const postFiles = (await readdir(new URL('posts/', seedDir))).filter((f) => f.endsWith('.md')).sort()
for (const [position, file] of postFiles.entries()) {
  const { cover, ...post } = parsePost(String(await read(`posts/${file}`)))
  const slug = file.replace(/^\d+-/, '').replace(/\.md$/, '')
  const cover_path = cover ? await upload('posts', `${cover}.webp`, await read(`covers/${cover}.webp`)) : null
  must(await supabase.from('posts').upsert({ slug, position, cover_path, ...post }, { onConflict: 'slug' }))
  console.log(`✓ publicação: ${post.title}`)
}

must(await supabase.from('classes').insert(data.classes))
console.log(`✓ ${data.classes.length} horários de atividades`)

must(await supabase.from('events').insert(data.events))
console.log(`✓ ${data.events.length} eventos`)

// Carrossel do topo e galeria (só se ainda não houver fotos).
if (!must(await supabase.from('photos').select('id')).length) {
  const captions = JSON.parse(await read('gallery/captions.json'))
  for (const [position, { file, caption }] of captions.entries()) {
    const path = await upload('gallery', file, await read(`gallery/${file}`))
    must(await supabase.from('photos').insert({ path, caption, position }))
  }
  console.log(`✓ ${captions.length} fotos`)
}

await supabase.auth.signOut()
