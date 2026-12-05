// Carrega o conteúdo inicial de supabase/seed/ usando uma conta admin.
// Uso: SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... node --env-file=.env scripts/seed.mjs
import { createClient } from '@supabase/supabase-js'
import { readFile, readdir } from 'node:fs/promises'

const seedDir = new URL('../supabase/seed/', import.meta.url)
const { VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env

const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY)

function must({ data, error }) {
  if (error) throw new Error(error.message)
  return data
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

must(await supabase.auth.signInWithPassword({ email: SEED_ADMIN_EMAIL, password: SEED_ADMIN_PASSWORD }))

const data = JSON.parse(await readFile(new URL('data.json', seedDir), 'utf8'))
must(await supabase.from('settings').upsert({ id: 1, ...data.settings }))
console.log('✓ informações do grupo')

const files = (await readdir(new URL('posts/', seedDir))).filter((f) => f.endsWith('.md')).sort()
for (const [position, file] of files.entries()) {
  const post = parsePost(await readFile(new URL(`posts/${file}`, seedDir), 'utf8'))
  const slug = file.replace(/^\d+-/, '').replace(/\.md$/, '')
  must(await supabase.from('posts').upsert({ slug, position, ...post }, { onConflict: 'slug' }))
  console.log(`✓ publicação: ${post.title}`)
}

must(await supabase.from('classes').insert(data.classes))
console.log(`✓ ${data.classes.length} horários de aula`)

must(await supabase.from('events').insert(data.events))
console.log(`✓ ${data.events.length} evento(s)`)

// Imagens iniciais do carrossel do topo (só se ainda não houver fotos).
const existing = must(await supabase.from('photos').select('id'))
if (!existing.length) {
  const images = (await readdir(new URL('gallery/', seedDir))).filter((f) => /\.(webp|jpe?g|png)$/.test(f)).sort()
  for (const [position, file] of images.entries()) {
    const path = `gallery/${file}`
    const ext = file.split('.').pop()
    const bytes = await readFile(new URL(`gallery/${file}`, seedDir))
    must(await supabase.storage.from('media').upload(path, bytes, { contentType: `image/${ext === 'jpg' ? 'jpeg' : ext}` }))
    must(await supabase.from('photos').insert({ path, caption: '', position }))
  }
  console.log(`✓ ${images.length} imagens no carrossel`)
}

await supabase.auth.signOut()
