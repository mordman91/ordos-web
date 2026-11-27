'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { WORK_CATEGORIES } from '@/lib/types'

function AuthForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()

  const [mode, setMode] = useState<'login' | 'signup'>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'login'
  )
  const [role, setRole] = useState<'homeowner' | 'contractor'>(
    searchParams.get('role') === 'contractor' ? 'contractor' : 'homeowner'
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [trade, setTrade] = useState('')

  const nextPath = searchParams.get('next') || '/dashboard'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }
      router.push(nextPath)
      router.refresh()
    } else {
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password })
      if (signUpError) {
        setError(signUpError.message)
        setLoading(false)
        return
      }

      const userId = data.user?.id
      if (!userId) {
        setError('Signup failed. Please try again.')
        setLoading(false)
        return
      }

      const { error: profileError } = await supabase.from('profiles').insert({
        id: userId,
        role,
        full_name: fullName,
      })
      if (profileError) {
        setError(profileError.message)
        setLoading(false)
        return
      }

      if (role === 'contractor') {
        await supabase.from('contractor_profiles').insert({
          id: userId,
          business_name: businessName || fullName,
          trade,
        })
      }

      router.push(nextPath)
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-gold rounded-md flex items-center justify-center text-dark font-black text-sm font-serif">
              HL
            </div>
            <span className="font-serif font-black text-white text-lg">HomeLedger</span>
          </Link>
          <h1 className="font-serif text-3xl font-black text-white mb-2">
            {mode === 'login' ? 'Welcome back.' : 'Create your account.'}
          </h1>
          <p className="text-white/40 text-sm">
            {mode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}
            <button
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-gold hover:text-gold-light transition-colors"
            >
              {mode === 'login' ? 'Sign up free' : 'Log in'}
            </button>
          </p>
        </div>

        <div className="bg-white/[0.04] border border-gold/20 rounded-2xl p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-red-300 text-sm mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                    I am a...
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['homeowner', 'contractor'] as const).map(r => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`py-3 px-4 rounded-lg text-sm font-medium border transition-all ${
                          role === r
                            ? 'bg-gold/15 border-gold text-gold'
                            : 'bg-white/[0.04] border-white/10 text-white/50 hover:border-white/20'
                        }`}
                      >
                        {r === 'homeowner' ? '🏠 Homeowner / Buyer' : '🔧 Contractor / Pro'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                    Full Name
                  </label>
                  <input
                    className="input-dark"
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="John Smith"
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                Email
              </label>
              <input
                className="input-dark"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@email.com"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                Password
              </label>
              <input
                className="input-dark"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            {mode === 'signup' && role === 'contractor' && (
              <>
                <div>
                  <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                    Business Name
                  </label>
                  <input
                    className="input-dark"
                    type="text"
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    placeholder="Johnson HVAC Services"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                    Your Trade
                  </label>
                  <select
                    className="input-dark bg-dark"
                    value={trade}
                    onChange={e => setTrade(e.target.value)}
                    required
                  >
                    <option value="">Select trade...</option>
                    {WORK_CATEGORIES.filter(
                      c => !['other', 'general', 'inspection'].includes(c.value)
                    ).map(c => (
                      <option key={c.value} value={c.value}>
                        {c.emoji} {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold justify-center py-3.5 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Log In →'
                : 'Create Account →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-dark" />}>
      <AuthForm />
    </Suspense>
  )
}
