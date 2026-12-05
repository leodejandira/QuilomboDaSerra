import type { ClassRow, Database, EventRow, PostRow, SettingsRow } from '../lib/database.types'
import { MEDIA_BUCKET, supabase } from '../lib/supabase'
import { unwrap } from './unwrap'

type Insert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']

// --- informações do grupo ---

export async function getSettings(): Promise<SettingsRow> {
  return unwrap(await supabase.from('settings').select().eq('id', 1).single())
}

export async function saveSettings(input: Omit<SettingsRow, 'id'>): Promise<SettingsRow> {
  return unwrap(await supabase.from('settings').upsert({ id: 1, ...input }).select().single())
}

// --- publicações ---

export async function listPosts(): Promise<PostRow[]> {
  return unwrap(await supabase.from('posts').select().order('position'))
}

export async function getPostBySlug(slug: string): Promise<PostRow | null> {
  return unwrap(await supabase.from('posts').select().eq('slug', slug).maybeSingle())
}

export async function getPost(id: string): Promise<PostRow> {
  return unwrap(await supabase.from('posts').select().eq('id', id).single())
}

export async function savePost(input: Insert<'posts'>, id?: string): Promise<PostRow> {
  const query = id ? supabase.from('posts').update(input).eq('id', id) : supabase.from('posts').insert(input)
  return unwrap(await query.select().single())
}

export async function setPostCover(id: string, cover_path: string | null): Promise<void> {
  unwrap(await supabase.from('posts').update({ cover_path }).eq('id', id))
}

export async function deletePost(post: PostRow): Promise<void> {
  if (post.cover_path) unwrap(await supabase.storage.from(MEDIA_BUCKET).remove([post.cover_path]))
  unwrap(await supabase.from('posts').delete().eq('id', post.id))
}

export async function uploadCover(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const path = `posts/${crypto.randomUUID()}.${ext}`
  unwrap(await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type }))
  return path
}

export async function removeMedia(path: string): Promise<void> {
  unwrap(await supabase.storage.from(MEDIA_BUCKET).remove([path]))
}

// --- eventos ---

export async function listEvents(): Promise<EventRow[]> {
  return unwrap(await supabase.from('events').select().order('starts_at'))
}

export async function listUpcomingEvents(limit: number): Promise<EventRow[]> {
  return unwrap(
    await supabase.from('events').select().gte('starts_at', new Date().toISOString()).order('starts_at').limit(limit),
  )
}

export async function getEvent(id: string): Promise<EventRow> {
  return unwrap(await supabase.from('events').select().eq('id', id).single())
}

export async function saveEvent(input: Insert<'events'>, id?: string): Promise<EventRow> {
  const query = id ? supabase.from('events').update(input).eq('id', id) : supabase.from('events').insert(input)
  return unwrap(await query.select().single())
}

export async function deleteEvent(id: string): Promise<void> {
  unwrap(await supabase.from('events').delete().eq('id', id))
}

// --- aulas ---

export async function listClasses(): Promise<ClassRow[]> {
  return unwrap(await supabase.from('classes').select().order('weekday').order('start_time'))
}

export async function saveClass(input: Insert<'classes'>, id?: string): Promise<ClassRow> {
  const query = id ? supabase.from('classes').update(input).eq('id', id) : supabase.from('classes').insert(input)
  return unwrap(await query.select().single())
}

export async function deleteClass(id: string): Promise<void> {
  unwrap(await supabase.from('classes').delete().eq('id', id))
}
