import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Apex Sim Lounge | Motorsport Performance Lounge',
  description:
    'Professional-grade motion simulators for serious drivers. 8 rigs. Membership-driven. Edmond / North OKC.',
  keywords: 'sim racing, motorsport, motion simulator, Edmond OKC, racing lounge',
  openGraph: {
    title: 'Apex Sim Lounge',
    description: 'Motorsport Performance Lounge — Edmond / North OKC',
    siteName: 'Apex Sim Lounge',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark`}>
      <body className="min-h-full flex flex-col antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  )
}
