import { useOutletContext } from 'react-router-dom'
import type { ItemKind, ItemRow, SettingsRow } from './database.types'
import { mediaUrl } from './supabase'

/** Dados do site carregados uma vez pelo Layout e repassados às páginas públicas. */
export type SiteData = { settings: SettingsRow; items: ItemRow[] }

/** Arquivos padrão, usados enquanto nada é enviado pelo painel. */
export const DEFAULT_LOGO = '/logo.svg'
export const DEFAULT_FACADE = '/img/fachada.webp'

export function useSite(): SiteData {
  return useOutletContext<SiteData>()
}

export function useSettings(): SettingsRow {
  return useSite().settings
}

export function useItems(kind: ItemKind): ItemRow[] {
  return useSite().items.filter((i) => i.kind === kind)
}

export function logoUrl(s: SettingsRow): string {
  return s.logo_path ? mediaUrl(s.logo_path) : DEFAULT_LOGO
}

export function facadeUrl(s: SettingsRow): string {
  return s.facade_path ? mediaUrl(s.facade_path) : DEFAULT_FACADE
}
