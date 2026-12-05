type SupabaseResult = { error: { message: string } | null }
type Data<R> = R extends { error: null; data: infer D } ? D : never

/** Retorna `data` de uma resposta do Supabase ou lança o erro. */
export function unwrap<R extends SupabaseResult>(result: R): Data<R> {
  if (result.error) throw new Error(result.error.message)
  return (result as unknown as { data: Data<R> }).data
}

/** Para chamadas que só retornam `error`. */
export function check(result: SupabaseResult): void {
  if (result.error) throw new Error(result.error.message)
}
