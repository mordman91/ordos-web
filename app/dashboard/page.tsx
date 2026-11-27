import { createClient } from '@/lib/supabase/server'
import Nav from '@/components/Nav'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import WorkRecordCard from '@/components/WorkRecordCard'
import type { WorkRecord } from '@/lib/types'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { claim?: string }
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  if (!profile) redirect('/auth')

  // Handle property claim from ?claim= param
  if (searchParams.claim) {
    await supabase
      .from('property_claims')
      .upsert({ user_id: user.id, property_id: searchParams.claim })
  }

  // ── CONTRACTOR DASHBOARD ──────────────────────────────────────────────────
  if (profile.role === 'contractor') {
    const { data: contractorProfile } = await supabase
      .from('contractor_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    const { data: records } = await supabase
      .from('work_records')
      .select('*, properties ( address_line, city, state ), work_photos ( id )')
      .eq('logged_by', user.id)
      .order('work_date', { ascending: false })
      .limit(50)

    const recordList = (records as any[]) ?? []
    const propertySet = new Set(recordList.map(r => r.property_id))
    const photoCount = recordList.reduce(
      (acc, r) => acc + (r.work_photos?.length ?? 0),
      0
    )

    return (
      <div className="min-h-screen bg-dark">
        <Nav />
        <div className="max-w-4xl mx-auto px-6 md:px-10 pt-24 pb-20">
          <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
            <div>
              <div className="label-gold mb-2">Contractor Dashboard</div>
              <h1 className="font-serif text-3xl font-black text-white">
                {contractorProfile?.business_name || profile.full_name}
              </h1>
              <p className="text-white/40 text-sm mt-1 capitalize">
                {contractorProfile?.trade || 'No trade set'} ·{' '}
                {contractorProfile?.service_area || 'No area set'}
              </p>
            </div>
            <Link href="/log-work" className="btn-gold">
              + Log New Work
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-10">
            {[
              { n: recordList.length, l: 'Work Records Logged' },
              { n: propertySet.size, l: 'Properties Covered' },
              { n: photoCount, l: 'Photos Uploaded' },
            ].map((s, i) => (
              <div
                key={i}
                className="bg-white/[0.04] border border-gold/15 rounded-xl p-5 text-center"
              >
                <div className="font-serif text-3xl font-black text-gold mb-1">
                  {s.n}
                </div>
                <div className="text-white/35 text-xs uppercase tracking-wide">{s.l}</div>
              </div>
            ))}
          </div>

          {/* Work records */}
          <div className="label-gold mb-4">Your Work Records</div>
          {recordList.length === 0 ? (
            <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-12 text-center">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="font-serif text-xl font-bold text-white mb-2">
                No records yet
              </h3>
              <p className="text-white/40 text-sm mb-6">
                Start logging your work. Every job you log builds your verified
                reputation on HomeLedger.
              </p>
              <Link href="/log-work" className="btn-gold">
                Log Your First Work Record →
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {recordList.map((r: any) => (
                <div
                  key={r.id}
                  className="bg-white/[0.04] border border-gold/15 rounded-xl p-5"
                >
                  <div className="text-xs text-white/35 mb-2 flex items-center gap-1.5">
                    <span>🏠</span>
                    <Link
                      href={`/property/${r.property_id}`}
                      className="hover:text-gold transition-colors"
                    >
                      {r.properties?.address_line}, {r.properties?.city}
                    </Link>
                  </div>
                  <WorkRecordCard record={r} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── HOMEOWNER DASHBOARD ───────────────────────────────────────────────────
  const { data: claims } = await supabase
    .from('property_claims')
    .select(
      'property_id, properties ( id, address_line, city, state, zip, work_records ( count ) )'
    )
    .eq('user_id', user.id)

  const propertyIds = claims?.map((c: any) => c.property_id) ?? []

  const { data: recentRecords } =
    propertyIds.length > 0
      ? await supabase
          .from('work_records')
          .select(
            '*, properties ( address_line, city ), contractor_profiles ( business_name, profiles ( full_name ) ), profiles ( full_name ), work_photos ( id )'
          )
          .in('property_id', propertyIds)
          .order('work_date', { ascending: false })
          .limit(20)
      : { data: [] }

  const propertiesList = claims?.map((c: any) => c.properties).filter(Boolean) ?? []
  const recentList = (recentRecords as WorkRecord[]) ?? []

  return (
    <div className="min-h-screen bg-dark">
      <Nav />
      <div className="max-w-4xl mx-auto px-6 md:px-10 pt-24 pb-20">
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <div className="label-gold mb-2">My Dashboard</div>
            <h1 className="font-serif text-3xl font-black text-white">
              Welcome back, {profile.full_name.split(' ')[0]}.
            </h1>
          </div>
          <div className="flex gap-3">
            <Link href="/" className="btn-gold">
              Search an Address
            </Link>
            <Link href="/log-work" className="btn-outline">
              + Log Work
            </Link>
          </div>
        </div>

        {/* My Properties */}
        <div className="mb-10">
          <div className="label-gold mb-4">My Properties</div>
          {propertiesList.length === 0 ? (
            <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-10 text-center">
              <div className="text-4xl mb-4">🏠</div>
              <h3 className="font-serif text-xl font-bold text-white mb-2">
                No properties added yet
              </h3>
              <p className="text-white/40 text-sm mb-6">
                Search for your address and claim your property to track its full
                history.
              </p>
              <Link href="/" className="btn-gold">
                Search Your Address →
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {propertiesList.map((p: any) => (
                <Link
                  key={p.id}
                  href={`/property/${p.id}`}
                  className="block bg-white/[0.04] border border-gold/15 rounded-xl p-5 hover:border-gold/40 transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-white font-semibold text-sm mb-1 group-hover:text-gold transition-colors">
                        {p.address_line}
                      </div>
                      <div className="text-white/35 text-xs">
                        {p.city}, {p.state}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-serif text-xl font-black text-gold">
                        {p.work_records?.[0]?.count ?? 0}
                      </div>
                      <div className="text-white/25 text-[10px]">Records</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        {recentList.length > 0 && (
          <div>
            <div className="label-gold mb-4">Recent Activity</div>
            <div className="bg-white/[0.04] border border-gold/15 rounded-xl px-6">
              {recentList.map(record => (
                <WorkRecordCard key={record.id} record={record} showProperty />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
