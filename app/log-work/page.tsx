'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Nav from '@/components/Nav'
import { createClient } from '@/lib/supabase/client'
import { WORK_CATEGORIES } from '@/lib/types'
import type { Property } from '@/lib/types'

function LogWorkForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()

  const [profile, setProfile] = useState<any>(null)
  const [contractorProfile, setContractorProfile] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submittedPropertyId, setSubmittedPropertyId] = useState('')

  // Property
  const [property, setProperty] = useState<Property | null>(null)
  const [addressLine, setAddressLine] = useState(searchParams.get('address') || '')
  const [city, setCity] = useState('St. Louis')
  const [state, setState] = useState('MO')
  const [zip, setZip] = useState('')
  const [yearBuilt, setYearBuilt] = useState('')

  // Work record
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [workDate, setWorkDate] = useState(new Date().toISOString().split('T')[0])
  const [description, setDescription] = useState('')
  const [contractorName, setContractorName] = useState('')
  const [permitNumber, setPermitNumber] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        router.push('/auth?next=/log-work')
        return
      }
      const { data: p } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      setProfile(p)
      if (p?.role === 'contractor') {
        const { data: cp } = await supabase
          .from('contractor_profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        setContractorProfile(cp)
        if (cp?.trade) setCategory(cp.trade)
      }
    })

    const propId = searchParams.get('property')
    if (propId) {
      supabase
        .from('properties')
        .select('*')
        .eq('id', propId)
        .single()
        .then(({ data }) => {
          if (data) setProperty(data)
        })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function findOrCreateProperty(): Promise<Property | null> {
    if (property) return property

    const addr = addressLine.trim()
    if (!addr || !city.trim()) return null

    // Try to find existing (case-insensitive)
    const { data: existing } = await supabase
      .from('properties')
      .select('*')
      .ilike('address_line', addr)
      .ilike('city', city.trim())
      .maybeSingle()

    if (existing) {
      setProperty(existing)
      return existing
    }

    const { data: created, error } = await supabase
      .from('properties')
      .insert({
        address_line: addr,
        city: city.trim(),
        state: state.trim() || 'MO',
        zip: zip || null,
        year_built: yearBuilt ? parseInt(yearBuilt) : null,
      })
      .select()
      .single()

    if (error) {
      setError(error.message)
      return null
    }
    setProperty(created)
    return created
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title || !category || !workDate) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    setError('')

    const prop = await findOrCreateProperty()
    if (!prop) {
      setError('Please enter the property address.')
      setLoading(false)
      return
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth')
      return
    }

    const { error: recError } = await supabase.from('work_records').insert({
      property_id: prop.id,
      logged_by: user.id,
      contractor_profile_id: contractorProfile ? user.id : null,
      title,
      category,
      work_date: workDate,
      description: description || null,
      contractor_name: contractorProfile ? null : contractorName || null,
      permit_number: permitNumber || null,
      verified: !!contractorProfile,
    })

    if (recError) {
      setError(recError.message)
      setLoading(false)
      return
    }

    setSubmittedPropertyId(prop.id)
    setSuccess(true)
    setTimeout(() => router.push(`/property/${prop.id}`), 1800)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="font-serif text-2xl font-black text-white mb-2">
            Work record logged!
          </h2>
          <p className="text-white/40 text-sm">Redirecting to property page...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark">
      <Nav />
      <div className="max-w-2xl mx-auto px-6 pt-24 pb-20">
        <div className="mb-8">
          <div className="label-gold mb-2">Log Work</div>
          <h1 className="font-serif text-3xl font-black text-white mb-2">
            Record a job.
          </h1>
          <p className="text-white/40 text-sm">
            Every record you log is permanently attached to that property address.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Property */}
          <div className="bg-white/[0.04] border border-gold/20 rounded-xl p-6">
            <div className="label-gold mb-4">Property</div>
            {property ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white font-semibold">{property.address_line}</div>
                  <div className="text-white/40 text-sm">
                    {property.city}, {property.state}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setProperty(null)}
                  className="text-white/30 text-xs hover:text-white/60 transition-colors"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                    Street Address *
                  </label>
                  <input
                    className="input-dark"
                    value={addressLine}
                    onChange={e => setAddressLine(e.target.value)}
                    placeholder="123 Main Street"
                    required={!property}
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                      City *
                    </label>
                    <input
                      className="input-dark"
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      placeholder="St. Louis"
                      required={!property}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                      State
                    </label>
                    <input
                      className="input-dark"
                      value={state}
                      onChange={e => setState(e.target.value)}
                      placeholder="MO"
                      maxLength={2}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                      ZIP
                    </label>
                    <input
                      className="input-dark"
                      value={zip}
                      onChange={e => setZip(e.target.value)}
                      placeholder="63105"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                      Year Built
                    </label>
                    <input
                      className="input-dark"
                      type="number"
                      value={yearBuilt}
                      onChange={e => setYearBuilt(e.target.value)}
                      placeholder="1987"
                      min="1800"
                      max="2026"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Work details */}
          <div className="bg-white/[0.04] border border-gold/20 rounded-xl p-6">
            <div className="label-gold mb-4">Work Details</div>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                  Job Title *
                </label>
                <input
                  className="input-dark"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. HVAC Annual Service & Filter Replacement"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                    Category *
                  </label>
                  <select
                    className="input-dark bg-dark"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    required
                  >
                    <option value="">Select category...</option>
                    {WORK_CATEGORIES.map(c => (
                      <option key={c.value} value={c.value}>
                        {c.emoji} {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                    Date of Work *
                  </label>
                  <input
                    className="input-dark"
                    type="date"
                    value={workDate}
                    onChange={e => setWorkDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                  Description
                </label>
                <textarea
                  className="input-dark resize-none"
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="What was done? Notes about condition, what was found, what was fixed..."
                />
              </div>
            </div>
          </div>

          {/* Contractor & permit */}
          <div className="bg-white/[0.04] border border-gold/20 rounded-xl p-6">
            <div className="label-gold mb-4">Contractor &amp; Permit</div>
            <div className="flex flex-col gap-3">
              {contractorProfile ? (
                <div className="flex items-center gap-3 py-2 px-4 bg-green-verified/[0.08] border border-green-verified/20 rounded-lg">
                  <span className="text-green-verified">✓</span>
                  <div>
                    <div className="text-white/80 text-sm font-medium">
                      {contractorProfile.business_name}
                    </div>
                    <div className="text-white/35 text-xs">
                      This record will be marked as verified
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                    Who Did This Work?
                  </label>
                  <input
                    className="input-dark"
                    value={contractorName}
                    onChange={e => setContractorName(e.target.value)}
                    placeholder="Contractor or company name"
                  />
                  <p className="text-white/25 text-xs mt-1.5">
                    If the contractor joins HomeLedger later, they can verify this
                    record.
                  </p>
                </div>
              )}
              <div>
                <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">
                  Permit Number (optional)
                </label>
                <input
                  className="input-dark"
                  value={permitNumber}
                  onChange={e => setPermitNumber(e.target.value)}
                  placeholder="e.g. STL-2024-01234"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold justify-center py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : 'Save Work Record →'}
          </button>

          <p className="text-white/20 text-xs text-center">
            This record will be permanently attached to the property address.
          </p>
        </form>
      </div>
    </div>
  )
}

export default function LogWorkPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-dark" />}>
      <LogWorkForm />
    </Suspense>
  )
}
