'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function Nav() {
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) {
        supabase.from('profiles').select('role').eq('id', user.id).single()
          .then(({ data }) => setRole(data?.role ?? null))
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        supabase.from('profiles').select('role').eq('id', session.user.id).single()
          .then(({ data }) => setRole(data?.role ?? null))
      } else {
        setRole(null)
      }
    })
    return () => subscription.unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-dark/97 backdrop-blur-sm border-b border-gold/20 h-16 flex items-center px-6 md:px-10 justify-between">
      <Link href="/" className="flex items-center gap-2.5">
        <div className="w-8 h-8 bg-gold rounded-md flex items-center justify-center text-dark font-black text-sm font-serif">HL</div>
        <span className="font-serif font-black text-white text-lg">HomeLedger</span>
      </Link>
      <div className="hidden md:flex items-center gap-6">
        <a href="/#how" className="text-tan text-xs font-medium tracking-widest uppercase hover:text-gold transition-colors">How It Works</a>
        <Link href="/" className="text-tan text-xs font-medium tracking-widest uppercase hover:text-gold transition-colors">Search a Home</Link>
      </div>
      <div className="flex items-center gap-3">
        {user ? (
          <>
            <Link href="/dashboard" className="text-sm text-tan hover:text-gold transition-colors">
              {role === 'contractor' ? 'My Work' : 'Dashboard'}
            </Link>
            {role === 'contractor' && (
              <Link href="/log-work" className="btn-gold text-xs py-2 px-4">+ Log Work</Link>
            )}
            <button onClick={signOut} className="text-xs text-white/30 hover:text-white/60 transition-colors">Sign out</button>
          </>
        ) : (
          <>
            <Link href="/auth" className="text-sm text-tan hover:text-gold transition-colors">Log in</Link>
            <Link href="/auth?mode=signup" className="btn-gold text-xs py-2 px-4">Sign up free</Link>
          </>
        )}
      </div>
    </nav>
  )
}
