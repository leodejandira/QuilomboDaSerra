import type { FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { useAction } from '../../hooks/useAction'

export function Login() {
  const { session, signIn } = useAuth()
  const { busy, error, run } = useAction()

  if (session) return <Navigate to="/admin" replace />

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    void run(() => signIn(String(form.get('email')), String(form.get('password'))))
  }

  return (
    <section className="container section">
      <form className="card form narrow" onSubmit={onSubmit}>
        <h1>Área do administrador</h1>
        <label>
          E-mail
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Senha
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <p className="error">{error === 'Invalid login credentials' ? 'E-mail ou senha inválidos.' : error}</p>}
        <button disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/" className="muted">← Voltar ao site</Link>
      </form>
    </section>
  )
}
