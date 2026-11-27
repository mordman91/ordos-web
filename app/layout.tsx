import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'HomeLedger — The Complete Record of Every Home',
  description: 'Search verified work history for any property address. Know every repair, upgrade, and contractor — before you buy or after you move in.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
