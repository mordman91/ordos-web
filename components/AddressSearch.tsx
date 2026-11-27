'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AddressSearchBar({ initialValue = '' }: { initialValue?: string }) {
  const [value, setValue] = useState(initialValue)
  const router = useRouter()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim()) return
    router.push('/?q=' + encodeURIComponent(value.trim()))
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center bg-white/[0.06] border border-gold/30 rounded-xl px-5 py-2 gap-3 focus-within:border-gold transition-colors max-w-xl"
    >
      <span className="text-white/30 text-lg flex-shrink-0">🔍</span>
      <input
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Enter a property address..."
        className="flex-1 bg-transparent border-none outline-none text-white text-base placeholder:text-white/25 py-2"
        autoComplete="off"
      />
      <button
        type="submit"
        className="bg-gold text-dark font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-gold-light transition-colors flex-shrink-0 whitespace-nowrap"
      >
        Search →
      </button>
    </form>
  )
}
