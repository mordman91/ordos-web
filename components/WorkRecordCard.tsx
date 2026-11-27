import type { WorkRecord } from '@/lib/types'
import { WORK_CATEGORIES } from '@/lib/types'

interface Props {
  record: WorkRecord
  showProperty?: boolean
}

export default function WorkRecordCard({ record }: Props) {
  const cat = WORK_CATEGORIES.find(c => c.value === record.category)
  const contractorName =
    record.contractor_profiles?.business_name ||
    record.contractor_profiles?.profiles?.full_name ||
    record.contractor_name ||
    record.profiles?.full_name ||
    'Unknown'

  return (
    <div className="flex gap-4 py-5 border-b border-white/5 last:border-0">
      <div className="flex flex-col items-center gap-1 pt-0.5">
        <div
          className={`w-3 h-3 rounded-full flex-shrink-0 ${
            record.verified
              ? 'bg-gold shadow-[0_0_0_3px_rgba(200,168,75,0.15)]'
              : 'bg-white/20'
          }`}
        />
        <div className="w-px flex-1 bg-white/5 min-h-[20px]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-sm font-semibold text-white/90 leading-snug">{record.title}</h3>
          <span className="text-xs text-white/30 flex-shrink-0 mt-0.5">
            {new Date(record.work_date).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>
        <div className="text-xs text-gold font-medium mb-1">{contractorName}</div>
        {record.description && (
          <p className="text-xs text-white/40 leading-relaxed mb-2">{record.description}</p>
        )}
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-white/40 font-medium">
            {cat?.emoji} {cat?.label}
          </span>
          {record.verified && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-verified/[0.12] text-green-verified font-semibold">
              ✓ Verified
            </span>
          )}
          {record.permit_number && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-white/40">
              🏛 Permit {record.permit_number}
            </span>
          )}
          {record.work_photos && record.work_photos.length > 0 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold/10 text-gold">
              📸 {record.work_photos.length} photo{record.work_photos.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
