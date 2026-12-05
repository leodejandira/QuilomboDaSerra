import { useState } from 'react'
import { errorMessage } from './useAsync'

/** Estado de "salvando…" e erro para ações de formulário. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, run }
}
