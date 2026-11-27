export type UserRole = 'homeowner' | 'contractor'

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  phone: string | null
  created_at: string
}

export interface ContractorProfile {
  id: string
  business_name: string
  trade: string
  license_number: string | null
  service_area: string | null
  bio: string | null
  verified: boolean
  created_at: string
  profiles?: Profile
}

export interface Property {
  id: string
  address_line: string
  city: string
  state: string
  zip: string | null
  year_built: number | null
  created_at: string
}

export interface WorkRecord {
  id: string
  property_id: string
  logged_by: string | null
  contractor_profile_id: string | null
  title: string
  description: string | null
  category: string
  work_date: string
  contractor_name: string | null
  permit_number: string | null
  verified: boolean
  created_at: string
  contractor_profiles?: ContractorProfile & { profiles: Profile }
  profiles?: Profile
  work_photos?: WorkPhoto[]
}

export interface WorkPhoto {
  id: string
  work_record_id: string
  storage_path: string
  caption: string | null
  created_at: string
}

export const WORK_CATEGORIES = [
  { value: 'hvac', label: 'HVAC', emoji: '🌡️' },
  { value: 'plumbing', label: 'Plumbing', emoji: '🔧' },
  { value: 'electrical', label: 'Electrical', emoji: '⚡' },
  { value: 'roofing', label: 'Roofing', emoji: '🏠' },
  { value: 'painting', label: 'Painting', emoji: '🎨' },
  { value: 'flooring', label: 'Flooring', emoji: '🪵' },
  { value: 'windows', label: 'Windows & Doors', emoji: '🪟' },
  { value: 'appliances', label: 'Appliances', emoji: '🍽️' },
  { value: 'pest', label: 'Pest Control', emoji: '🛡️' },
  { value: 'sewer', label: 'Sewer & Drain', emoji: '💧' },
  { value: 'landscaping', label: 'Landscaping', emoji: '🌿' },
  { value: 'cleaning', label: 'Cleaning & Maintenance', emoji: '✨' },
  { value: 'foundation', label: 'Foundation & Structural', emoji: '🏗️' },
  { value: 'inspection', label: 'Inspection', emoji: '🔍' },
  { value: 'general', label: 'General Repair', emoji: '🔩' },
  { value: 'other', label: 'Other', emoji: '📋' },
]
