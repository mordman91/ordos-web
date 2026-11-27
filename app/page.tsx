import { createClient } from '@/lib/supabase/server'
import Nav from '@/components/Nav'
import Link from 'next/link'
import AddressSearchBar from '@/components/AddressSearch'

export default async function HomePage({
  searchParams,
}: {
  searchParams: { q?: string }
}) {
  const query = searchParams.q

  if (query) {
    const supabase = await createClient()
    const searchTerm = query.toLowerCase()

    const { data: properties } = await supabase
      .from('properties')
      .select('*, work_records(count)')
      .or(
        `address_line.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%,zip.ilike.%${searchTerm}%`
      )
      .limit(20)

    return (
      <div className="min-h-screen bg-dark">
        <Nav />
        <div className="max-w-3xl mx-auto px-6 pt-28 pb-20">
          <div className="mb-8">
            <div className="label-gold mb-3">Search Results</div>
            <h1 className="font-serif text-3xl font-black text-white mb-2">
              &ldquo;{query}&rdquo;
            </h1>
            <p className="text-white/40 text-sm">
              {properties?.length ?? 0} propert
              {properties?.length === 1 ? 'y' : 'ies'} found
            </p>
          </div>

          <div className="mb-6">
            <AddressSearchBar initialValue={query} />
          </div>

          {properties && properties.length > 0 ? (
            <div className="flex flex-col gap-3">
              {properties.map((p: any) => (
                <Link
                  key={p.id}
                  href={`/property/${p.id}`}
                  className="block bg-white/[0.04] border border-gold/15 rounded-xl p-5 hover:border-gold/40 hover:bg-white/[0.06] transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-white font-semibold text-sm mb-1 group-hover:text-gold transition-colors">
                        {p.address_line}
                      </div>
                      <div className="text-white/40 text-xs">
                        {p.city}, {p.state} {p.zip}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-serif text-2xl font-black text-gold">
                        {p.work_records?.[0]?.count ?? 0}
                      </div>
                      <div className="text-white/30 text-[10px] uppercase tracking-wide">
                        Records
                      </div>
                    </div>
                  </div>
                  {p.year_built && (
                    <div className="text-white/25 text-xs mt-2">
                      Built {p.year_built}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-10 text-center">
              <div className="text-4xl mb-4">🏠</div>
              <h3 className="font-serif text-xl font-bold text-white mb-2">
                No records found yet
              </h3>
              <p className="text-white/40 text-sm mb-6 leading-relaxed">
                This address isn&apos;t in HomeLedger yet. Be the first to add
                it and start building its history.
              </p>
              <Link
                href={`/log-work?address=${encodeURIComponent(query)}`}
                className="btn-gold"
              >
                Add this property + log first record →
              </Link>
            </div>
          )}

          <div className="mt-8 text-center">
            <p className="text-white/25 text-xs mb-3">
              Don&apos;t see the exact address?
            </p>
            <Link
              href={`/log-work?address=${encodeURIComponent(query)}`}
              className="text-gold text-sm hover:text-gold-light transition-colors"
            >
              Add this property to HomeLedger →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Landing page
  return (
    <div className="min-h-screen">
      <Nav />

      {/* HERO */}
      <section className="min-h-screen bg-dark flex items-center pt-16 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 15% 60%, rgba(200,168,75,0.07) 0%, transparent 50%), radial-gradient(circle at 85% 20%, rgba(61,74,53,0.4) 0%, transparent 50%)',
          }}
        />
        <div className="max-w-5xl mx-auto px-6 md:px-10 py-24 relative z-10">
          <div className="max-w-2xl">
            <div className="label-gold mb-5 flex items-center gap-3">
              <span className="w-8 h-px bg-gold inline-block" />
              Know Every Home. Completely.
            </div>
            <h1 className="font-serif text-5xl md:text-7xl font-black text-white leading-[1.05] mb-6">
              Every repair.
              <br />
              Every upgrade.
              <br />
              <em className="text-gold not-italic">Every contractor.</em>
            </h1>
            <p className="text-white/55 text-lg font-light leading-relaxed mb-10 max-w-xl">
              When you buy a home, you get a seller&apos;s disclosure and a list
              of pulled permits. That&apos;s it.{' '}
              <strong className="text-white/85 font-medium">
                HomeLedger is the complete, verified record
              </strong>{' '}
              of everything done to a home — attached to the address forever.
            </p>
            <AddressSearchBar />
            <div className="flex flex-wrap gap-5 mt-5">
              <Link
                href="/auth?mode=signup&role=contractor"
                className="text-xs text-white/35 hover:text-gold transition-colors flex items-center gap-1.5"
              >
                <span>🔧</span> I&apos;m a contractor — log my work
              </Link>
              <span className="text-white/15 text-xs">·</span>
              <a
                href="#how"
                className="text-xs text-white/35 hover:text-gold transition-colors"
              >
                See how it works ↓
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-off-white py-24 px-6 md:px-10" id="how">
        <div className="max-w-5xl mx-auto">
          <div className="label-gold mb-3">The platform</div>
          <h2 className="section-title text-dark mb-4">
            Simple for everyone involved.
          </h2>
          <p className="text-dark/50 text-lg font-light max-w-xl mb-14">
            HomeLedger works because it benefits both sides. Contractors build a
            verified reputation. Homeowners get a complete record — forever.
          </p>

          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <div className="text-xs font-bold tracking-widest uppercase text-olive mb-6 pb-3 border-b border-cream-dark">
                For Home Buyers &amp; Owners
              </div>
              <div className="flex flex-col gap-8">
                {[
                  {
                    n: '01',
                    icon: '🔍',
                    title: 'Search Any Address',
                    body: 'Enter any property address. See the full verified work history attached to that address — going back as far as records exist.',
                  },
                  {
                    n: '02',
                    icon: '📂',
                    title: 'See the Complete Record',
                    body: 'Every logged job: who did it, when, what was done, photos, and whether it was permitted. Filter by category, date, or contractor.',
                  },
                  {
                    n: '03',
                    icon: '📞',
                    title: 'Contact the Right Contractor',
                    body: 'Find the HVAC tech who serviced the system for 8 years. Discover the painter your neighbor used. Build relationships with people who know your home.',
                  },
                ].map(s => (
                  <div key={s.n} className="flex gap-4">
                    <div className="font-serif text-5xl font-black text-light-tan leading-none flex-shrink-0 w-10">
                      {s.n}
                    </div>
                    <div>
                      <div className="text-xl mb-1">{s.icon}</div>
                      <h4 className="font-semibold text-dark mb-2">{s.title}</h4>
                      <p className="text-sm text-dark/50 font-light leading-relaxed">
                        {s.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold tracking-widest uppercase text-olive mb-6 pb-3 border-b border-cream-dark">
                For Contractors &amp; Service Pros
              </div>
              <div className="flex flex-col gap-8">
                {[
                  {
                    n: '01',
                    icon: '🪪',
                    title: 'Claim Your Profile',
                    body: 'Create a free verified contractor profile with your trade, license, and service area. Your work is your marketing.',
                  },
                  {
                    n: '02',
                    icon: '📝',
                    title: 'Log Your Work',
                    body: 'After every job, add a record: address, what you did, photos, notes, date. Takes 2 minutes. Attached to that property forever.',
                  },
                  {
                    n: '03',
                    icon: '📈',
                    title: 'Get Found by Future Owners',
                    body: "When a home sells, the new owner searches HomeLedger and finds you. Work follows the house, not the owner.",
                  },
                ].map(s => (
                  <div key={s.n} className="flex gap-4">
                    <div className="font-serif text-5xl font-black text-light-tan leading-none flex-shrink-0 w-10">
                      {s.n}
                    </div>
                    <div>
                      <div className="text-xl mb-1">{s.icon}</div>
                      <h4 className="font-semibold text-dark mb-2">{s.title}</h4>
                      <p className="text-sm text-dark/50 font-light leading-relaxed">
                        {s.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-olive py-20 px-6 md:px-10 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-serif text-4xl font-black text-white mb-4">
            Start building your home&apos;s record today.
          </h2>
          <p className="text-white/55 font-light mb-8">
            Free for homeowners. Free for contractors to log work. The record
            stays with the address forever.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/auth?mode=signup" className="btn-gold">
              Create Free Account →
            </Link>
            <Link
              href="/auth?mode=signup&role=contractor"
              className="btn-outline"
            >
              I&apos;m a contractor
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-dark border-t border-gold/15 px-6 md:px-10 py-12">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-between gap-8">
          <div>
            <div className="font-serif font-black text-2xl text-white mb-2">
              Home<span className="text-gold">Ledger</span>
            </div>
            <p className="text-white/30 text-sm max-w-xs font-light">
              The complete, verified record of everything done to a home.
            </p>
          </div>
          <div className="flex gap-12">
            <div>
              <div className="text-[10px] font-bold tracking-widest uppercase text-tan mb-4">
                Platform
              </div>
              <div className="flex flex-col gap-2">
                <a
                  href="#how"
                  className="text-white/40 text-sm hover:text-gold transition-colors"
                >
                  How It Works
                </a>
                <Link
                  href="/auth"
                  className="text-white/40 text-sm hover:text-gold transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/auth?mode=signup"
                  className="text-white/40 text-sm hover:text-gold transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-5xl mx-auto mt-10 pt-6 border-t border-white/5 flex justify-between text-xs text-white/20 flex-wrap gap-2">
          <span>© 2025 HomeLedger</span>
          <span>Know every home. Completely.</span>
        </div>
      </footer>
    </div>
  )
}
