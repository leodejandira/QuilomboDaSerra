// Tipos do schema (supabase gen types typescript), reduzidos ao necessário.
// Regerar: npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

export type SettingsRow = {
  id: number
  group_name: string
  tagline: string
  address: string
  address_note: string
  city: string
  cep: string
  whatsapp: string | null
  instagram: string | null
  facebook: string | null
  youtube: string | null
  email: string | null
}

export type PostRow = {
  id: string
  slug: string
  title: string
  summary: string
  body: string
  cover_path: string | null
  position: number
  published: boolean
  updated_at: string
}

export type EventRow = {
  id: string
  title: string
  description: string
  starts_at: string
  ends_at: string | null
  location_name: string
  address: string
  created_at: string
}

export type ClassRow = {
  id: string
  weekday: number
  start_time: string
  end_time: string
  title: string
  audience: string
  created_at: string
}

type Generated = 'id' | 'created_at' | 'updated_at'

export type Database = {
  __InternalSupabase: { PostgrestVersion: '17.1' }
  public: {
    Tables: {
      admins: Table<{ user_id: string }, { user_id: string }>
      settings: Table<SettingsRow, Partial<SettingsRow> & { group_name: string }>
      posts: Table<PostRow, Omit<PostRow, Generated> & { id?: string }>
      events: Table<EventRow, Omit<EventRow, Generated>>
      classes: Table<ClassRow, Omit<ClassRow, Generated>>
    }
    Views: { [_ in never]: never }
    Functions: { is_admin: { Args: Record<PropertyKey, never>; Returns: boolean } }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
