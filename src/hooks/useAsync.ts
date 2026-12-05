import { useCallback, useEffect, useState } from 'react'

type State<T> = { data: T | null; error: string | null; loading: boolean }

/** Executa `load` ao montar (e quando `deps` mudam) e expõe `reload`. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: true })

  // `deps` controla quando recarregar (mesma semântica do useEffect).
  const run = useCallback(load, deps)

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      setState({ data: await run(), error: null, loading: false })
    } catch (e) {
      setState({ data: null, error: errorMessage(e), loading: false })
    }
  }, [run])

  useEffect(() => {
    void reload()
  }, [reload])

  return { ...state, reload, setData: (data: T) => setState((s) => ({ ...s, data })) }
}

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e)
}
