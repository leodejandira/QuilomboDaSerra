// Tipos do schema (supabase gen types typescript), reduzidos ao necessário.
// Regerar: npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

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
  about_intro: string
  mission: string
  vision: string
  history: string
  motto: string
  legal_name: string
  cnpj: string
  culture_point_text: string
  culture_point_id: string
  culture_point_date: string
  sdgs: number[]
  logo_path: string | null
  facade_path: string | null
  donation_text: string
  donation_pix: string
  donation_url: string
  hero_badge: string
}

export type ItemKind = 'value' | 'impact' | 'axis' | 'activity' | 'partner' | 'timeline' | 'support' | 'recognition' | 'document'

export type ItemRow = {
  id: string
  kind: ItemKind
  title: string
  body: string
  link: string
  highlight: boolean
  position: number
  /** Ano ou período do documento (prestação de contas). */
  period: string
  /** PDF no bucket "media" (prestação de contas). */
  file_path: string | null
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

export type PhotoRow = {
  id: string
  path: string
  caption: string
  position: number
  created_at: string
}

export type SignupRow = {
  id: string
  name: string
  age: number | null
  whatsapp: string
  email: string | null
  guardian_name: string | null
  class_id: string | null
  message: string
  consent: boolean
  contacted: boolean
  created_at: string
}

/** Colunas que o visitante pode enviar (privilégio por coluna no banco). */
export type SignupInput = Pick<SignupRow, 'name' | 'age' | 'whatsapp' | 'email' | 'guardian_name' | 'class_id' | 'message' | 'consent'>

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
      photos: Table<PhotoRow, Omit<PhotoRow, Generated>>
      institutional_items: Table<ItemRow, Omit<ItemRow, 'id'>>
      signups: {
        Row: SignupRow
        Insert: SignupInput
        Update: Pick<SignupRow, 'contacted'>
        Relationships: [
          {
            foreignKeyName: 'signups_class_id_fkey'
            columns: ['class_id']
            isOneToOne: false
            referencedRelation: 'classes'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      restore_content: { Args: { payload: Json }; Returns: undefined }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
