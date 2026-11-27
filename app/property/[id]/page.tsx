import { createClient } from '@/lib/supabase/server'
import Nav from '@/components/Nav'
import WorkRecordCard from '@/components/WorkRecordCard'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { WorkRecord } from '@/lib/types'
import { WORK_CATEGORIES } from '@/lib/types'

export default async function PropertyPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: property } = await supabase
    .from('properties')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!property) return notFound()

  const { data: records } = await supabase
    .from('work_records')
    .select(
      `
      *,
      contractor_profiles (
        business_name,
        trade,
        verified,
        profiles ( full_name )
      ),
      profiles ( full_name ),
      work_photos ( id, storage_path, caption )
    `
    )
    .eq('property_id', params.id)
    .order('work_date', { ascending: false })

  let userProfile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    userProfile = data
  }

  let isClaimed = false
  if (user && userProfile?.role === 'homeowner') {
    const { data } = await supabase
      .from('property_claims')
      .select('id')
      .eq('user_id', user.id)
      .eq('property_id', params.id)
      .single()
    isClaimed = !!data
  }

  const recordList = (records as WorkRecord[]) ?? []
  const totalRecords = recordList.length
  const contractorSet = new Set(
    recordList
      .map(r => r.contractor_profiles?.business_name || r.contractor_name)
      .filter(Boolean)
  )
  const photoCount = recordList.reduce(
    (acc, r) => acc + (r.work_photos?.length ?? 0),
    0
  )
  const permitCount = recordList.filter(r => r.permit_number).length

  const careScore =
    totalRecords >= 15 ? 'A' : totalRecords >= 8 ? 'B' : totalRecords >= 3 ? 'C' : 'D'
  const careColor = {
    A: 'text-green-verified',
    B: 'text-gold',
    C: 'text-tan',
    D: 'text-white/30',
  }[careScore]

  const catCounts: Record<string, number> = {}
  recordList.forEach(r => {
    catCounts[r.category] = (catCounts[r.category] || 0) + 1
  })

  return (
    <div className="min-h-screen bg-dark">
      <Nav />
      <div className="max-w-5xl mx-auto px-6 md:px-10 pt-24 pb-20">
        {/* Back + actions */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <Link
            href="/"
            className="text-white/30 text-sm hover:text-gold transition-colors flex items-center gap-1.5"
          >
            ← Search Again
          </Link>
          <div className="flex gap-3">
            {user && userProfile?.role === 'contractor' && (
              <Link
                href={`/log-work?property=${params.id}`}
                className="btn-gold text-xs py-2 px-4"
              >
                + Log Work Here
              </Link>
            )}
            {user && userProfile?.role === 'homeowner' && (
              <Link
                href={`/log-work?property=${params.id}`}
                className="btn-gold text-xs py-2 px-4"
              >
                + Log Work
              </Link>
            )}
          </div>
        </div>

        {/* Property header */}
        <div className="bg-white/[0.04] border border-gold/20 rounded-2xl overflow-hidden mb-6">
          <div className="p-6 md:p-8 flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="label-gold mb-2">Property Record</div>
              <h1 className="font-serif text-2xl md:text-3xl font-black text-white mb-1">
                {property.address_line}
              </h1>
              <p className="text-white/40 text-sm">
                {property.city}, {property.state}
                {property.zip ? ` ${property.zip}` : ''}
                {property.year_built ? ` · Built ${property.year_built}` : ''}
              </p>

              {user && userProfile?.role === 'homeowner' && !isClaimed && (
                <Link
                  href={`/dashboard?claim=${property.id}`}
                  className="inline-block mt-3 text-xs text-gold border border-gold/30 px-3 py-1.5 rounded hover:bg-gold/10 transition-colors"
                >
                  + Add to my properties
                </Link>
              )}
              {isClaimed && (
                <span className="inline-block mt-3 text-xs text-green-verified font-medium">
                  ✓ Your property
                </span>
              )}
            </div>
            <div className="text-center bg-white/[0.04] border border-white/[0.08] rounded-xl p-4 flex-shrink-0">
              <div className={`font-serif text-4xl font-black ${careColor}`}>
                {careScore}
              </div>
              <div className="text-white/25 text-[10px] uppercase tracking-widest mt-1">
                Care Score
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 border-t border-white/[0.08]">
            {[
              { n: totalRecords, l: 'Work Records' },
              { n: contractorSet.size, l: 'Contractors' },
              { n: photoCount, l: 'Photos' },
              { n: permitCount, l: 'Permits' },
            ].map((s, i) => (
              <div
                key={i}
                className={`py-4 text-center ${i < 3 ? 'border-r border-white/[0.08]' : ''}`}
              >
                <div className="font-serif text-2xl font-black text-gold">{s.n}</div>
                <div className="text-white/30 text-[10px] uppercase tracking-wide mt-0.5">
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Timeline */}
          <div className="md:col-span-2">
            <div className="label-gold mb-4">Work History</div>
            {recordList.length === 0 ? (
              <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-10 text-center">
                <div className="text-3xl mb-3">📋</div>
                <p className="text-white/40 text-sm mb-4">No work records yet.</p>
                {user ? (
                  <Link
                    href={`/log-work?property=${params.id}`}
                    className="btn-gold text-xs py-2 px-4"
                  >
                    Be the first to log work here
                  </Link>
                ) : (
                  <Link
                    href={`/auth?mode=signup&next=/log-work?property=${params.id}`}
                    className="text-gold text-sm hover:text-gold-light transition-colors"
                  >
                    Sign up to log work →
                  </Link>
                )}
              </div>
            ) : (
              <div className="bg-white/[0.04] border border-gold/15 rounded-xl px-6">
                {recordList.map(record => (
                  <WorkRecordCard key={record.id} record={record} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-4">
            {contractorSet.size > 0 && (
              <div className="bg-white/[0.04] border border-gold/15 rounded-xl p-5">
                <div className="label-gold mb-4">Contractors</div>
                <div className="flex flex-col gap-3">
                  {Array.from(contractorSet).map((name, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gold/15 rounded-full flex items-center justify-center text-gold font-bold text-sm flex-shrink-0">
                        {(name as string).charAt(0)}
                      </div>
                      <span className="text-white/70 text-sm">{name as string}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Object.keys(catCounts).length > 0 && (
              <div className="bg-white/[0.04] border border-gold/15 rounded-xl p-5">
                <div className="label-gold mb-4">By Category</div>
                <div className="flex flex-col gap-2">
                  {Object.entries(catCounts)
                    .sort(([, a], [, b]) => b - a)
                    .map(([cat, count]) => {
                      const catDef = WORK_CATEGORIES.find(c => c.value === cat)
                      return (
                        <div key={cat} className="flex items-center justify-between text-sm">
                          <span className="text-white/55">
                            {catDef?.emoji} {catDef?.label || cat}
                          </span>
                          <span className="text-gold font-semibold text-xs">{count}</span>
                        </div>
                      )
                    })}
                </div>
              </div>
            )}

            {!user && (
              <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-5 text-center">
                <p className="text-white/40 text-xs mb-3 leading-relaxed">
                  Contractor who&apos;s worked on this property?
                </p>
                <Link
                  href={`/auth?mode=signup&role=contractor`}
                  className="text-gold text-xs hover:text-gold-light transition-colors"
                >
                  Log your work here →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
