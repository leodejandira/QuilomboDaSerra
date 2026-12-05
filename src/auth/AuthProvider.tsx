import type { Session } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { check, unwrap } from '../api/unwrap'
import { supabase } from '../lib/supabase'

type AuthState = {
  session: Session | null
  isAdmin: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      if (!next) {
        setIsAdmin(false)
        setLoading(false)
        return
      }
      setLoading(true)
      // Fora do callback para não travar o cliente do Supabase.
      setTimeout(async () => {
        const { data: admin } = await supabase.rpc('is_admin')
        setIsAdmin(admin === true)
        setLoading(false)
      })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const value: AuthState = {
    session,
    isAdmin,
    loading,
    async signIn(email, password) {
      unwrap(await supabase.auth.signInWithPassword({ email, password }))
    },
    async signOut() {
      check(await supabase.auth.signOut())
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth fora do AuthProvider')
  return ctx
}
