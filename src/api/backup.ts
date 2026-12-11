import JSZip from 'jszip'
import type { Json } from '../lib/database.types'
import { MEDIA_BUCKET, supabase } from '../lib/supabase'
import { OG_IMAGE_PATH } from './content'
import { unwrap } from './unwrap'

/**
 * Backup = um .zip com:
 *   backup.json  → manifesto + linhas de todas as tabelas de conteúdo
 *   media/…      → arquivos do bucket "media" referenciados pelo conteúdo
 * Usuários de login (auth) não entram: continuam os mesmos no Supabase.
 */
export const BACKUP_APP = 'espaco-cultura-no-beco'
export const BACKUP_VERSION = 1

const CONTENT_TABLES = ['institutional_items', 'posts', 'events', 'classes', 'photos'] as const
type ContentTable = (typeof CONTENT_TABLES)[number] | 'signups'

type Row = Record<string, unknown>

export interface Backup {
  app: string
  version: number
  created_at: string
  tables: { settings: Row } & Partial<Record<ContentTable, Row[]>>
  files: string[]
  /** Tipo (MIME) de cada arquivo: o .zip não guarda isso e o bucket só aceita imagens. */
  types?: Record<string, string>
}

export interface BackupSummary {
  createdAt: string
  counts: { label: string; count: number }[]
  files: number
  hasSignups: boolean
}

const LABELS: Record<ContentTable, string> = {
  posts: 'Publicações',
  events: 'Eventos',
  classes: 'Atividades da semana',
  photos: 'Fotos da galeria',
  institutional_items: 'Itens institucionais',
  signups: 'Pré-inscrições',
}

const MIME: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif', pdf: 'application/pdf',
}

function referencedFiles(tables: Backup['tables']): string[] {
  const s = tables.settings
  const paths = [
    s.logo_path, s.facade_path,
    ...(tables.posts ?? []).map((p) => p.cover_path),
    ...(tables.photos ?? []).map((p) => p.path),
    ...(tables.institutional_items ?? []).map((i) => i.file_path),
  ]
  return [...new Set(paths.filter((p): p is string => typeof p === 'string' && p !== ''))]
}

async function downloadMedia(path: string): Promise<Blob | null> {
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).download(path)
  return error ? null : data
}

/** Gera o .zip. `onProgress` recebe uma mensagem curta para a tela. */
export async function createBackup(includeSignups: boolean, onProgress: (msg: string) => void): Promise<Blob> {
  onProgress('Lendo tabelas…')
  const tables: Backup['tables'] = {
    settings: unwrap(await supabase.from('settings').select('*').eq('id', 1).single()) as Row,
  }
  for (const t of CONTENT_TABLES) tables[t] = unwrap(await supabase.from(t).select('*')) as Row[]
  if (includeSignups) tables.signups = unwrap(await supabase.from('signups').select('*')) as Row[]

  const zip = new JSZip()
  const files: string[] = []
  const types: Record<string, string> = {}
  const wanted = [...referencedFiles(tables), OG_IMAGE_PATH]
  for (const [i, path] of wanted.entries()) {
    onProgress(`Baixando arquivos ${i + 1}/${wanted.length}…`)
    const blob = await downloadMedia(path)
    if (!blob) continue // arquivo ausente no bucket: segue sem ele
    zip.file(`media/${path}`, blob)
    files.push(path)
    if (blob.type) types[path] = blob.type
  }

  const backup: Backup = { app: BACKUP_APP, version: BACKUP_VERSION, created_at: new Date().toISOString(), tables, files, types }
  zip.file('backup.json', JSON.stringify(backup, null, 2))
  onProgress('Compactando…')
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
}

export interface LoadedBackup {
  backup: Backup
  zip: JSZip
  summary: BackupSummary
}

/** Abre e valida um .zip de backup, sem alterar nada. */
export async function readBackup(file: File): Promise<LoadedBackup> {
  let zip: JSZip
  try {
    zip = await JSZip.loadAsync(file)
  } catch {
    throw new Error('Este arquivo não é um .zip válido.')
  }
  const json = zip.file('backup.json')
  if (!json) throw new Error('O .zip não contém backup.json: não é um backup deste site.')

  let backup: Backup
  try {
    backup = JSON.parse(await json.async('string')) as Backup
  } catch {
    throw new Error('backup.json está corrompido.')
  }
  if (backup.app !== BACKUP_APP) throw new Error('Este backup é de outro sistema.')
  if (backup.version > BACKUP_VERSION) throw new Error('Backup gerado por uma versão mais nova do site.')
  if (!backup.tables?.settings || !CONTENT_TABLES.every((t) => Array.isArray(backup.tables[t]))) {
    throw new Error('Backup incompleto: faltam tabelas.')
  }
  const missing = backup.files.filter((f) => !zip.file(`media/${f}`))
  if (missing.length) throw new Error(`Faltam ${missing.length} arquivo(s) de imagem dentro do .zip.`)

  const hasSignups = Array.isArray(backup.tables.signups)
  const shown: ContentTable[] = [...CONTENT_TABLES, ...(hasSignups ? (['signups'] as const) : [])]
  return {
    backup,
    zip,
    summary: {
      createdAt: backup.created_at,
      counts: shown.map((t) => ({ label: LABELS[t], count: backup.tables[t]?.length ?? 0 })),
      files: backup.files.length,
      hasSignups,
    },
  }
}

/** Substitui o conteúdo do site pelo do backup: envia as imagens e troca as tabelas numa única transação. */
export async function restoreBackup({ backup, zip }: LoadedBackup, onProgress: (msg: string) => void): Promise<void> {
  for (const [i, path] of backup.files.entries()) {
    onProgress(`Enviando arquivos ${i + 1}/${backup.files.length}…`)
    const ext = path.split('.').pop()?.toLowerCase() ?? ''
    const type = backup.types?.[path] ?? MIME[ext] ?? 'image/jpeg'
    const data = new Blob([await zip.file(`media/${path}`)!.async('arraybuffer')], { type })
    unwrap(await supabase.storage.from(MEDIA_BUCKET).upload(path, data, { upsert: true, contentType: type }))
  }
  onProgress('Restaurando tabelas…')
  unwrap(await supabase.rpc('restore_content', { payload: backup as unknown as Json }))
}
