import { MemberNav } from '@/components/member-nav'

export const metadata = {
  title: 'Members | Apex Sim Lounge',
  description: 'Apex Sim Lounge member dashboard — feed, leaderboard, bookings, and profiles.',
}

export default function MembersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col md:flex-row">
      <MemberNav />
      <main className="flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  )
}
