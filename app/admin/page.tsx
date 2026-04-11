import { SEED_MEMBERS, TIER_LABELS } from '@/lib/seed-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const MONTHLY_REVENUE = [
  { month: 'Nov', value: 74200 },
  { month: 'Dec', value: 89400 },
  { month: 'Jan', value: 93100 },
  { month: 'Feb', value: 86700 },
  { month: 'Mar', value: 98300 },
  { month: 'Apr', value: 101560 },
]

const MAX_REV = Math.max(...MONTHLY_REVENUE.map((m) => m.value))

type RigStatus = 'available' | 'in-use' | 'maintenance'

const RIGS: { id: number; status: RigStatus; member?: string }[] = [
  { id: 1, status: 'in-use', member: 'Sophie Laurent' },
  { id: 2, status: 'in-use', member: 'Jake Harmon' },
  { id: 3, status: 'available' },
  { id: 4, status: 'in-use', member: 'Chris Nakamura' },
  { id: 5, status: 'in-use', member: 'Natalie Shen' },
  { id: 6, status: 'maintenance' },
  { id: 7, status: 'in-use', member: 'Brett Sullivan' },
  { id: 8, status: 'in-use', member: 'Marcus Webb' },
]

const TODAY_BOOKINGS = [
  { time: '10:00', duration: '1h', rig: 2, member: 'Jake Harmon', status: 'completed' },
  { time: '11:00', duration: '2h', rig: 5, member: 'Natalie Shen', status: 'completed' },
  { time: '12:00', duration: '1h', rig: 1, member: 'Devon Park', status: 'completed' },
  { time: '13:00', duration: '1h', rig: 3, member: 'Ryan Okafor', status: 'completed' },
  { time: '14:00', duration: '2h', rig: 4, member: 'Chris Nakamura', status: 'active' },
  { time: '14:00', duration: '1h', rig: 7, member: 'Brett Sullivan', status: 'active' },
  { time: '15:30', duration: '1h', rig: 8, member: 'Marcus Webb', status: 'upcoming' },
  { time: '16:00', duration: '2h', rig: 1, member: 'Sophie Laurent', status: 'upcoming' },
]

const RECENT_MEMBERS = SEED_MEMBERS.slice(-4).reverse()

const RIG_STATUS_CONFIG: Record<RigStatus, { label: string; dot: string; text: string }> = {
  'available': { label: 'Available', dot: '#22c55e', text: 'text-green-400' },
  'in-use': { label: 'In Use', dot: '#C1272D', text: 'text-red-400' },
  'maintenance': { label: 'Maintenance', dot: '#f59e0b', text: 'text-amber-400' },
}

const BOOKING_STATUS_CONFIG = {
  completed: { label: 'Done', color: 'text-white/30' },
  active: { label: 'Active', color: 'text-green-400' },
  upcoming: { label: 'Upcoming', color: 'text-blue-400' },
}

function formatCurrency(n: number): string {
  return '$' + n.toLocaleString('en-US')
}

export default function AdminDashboard() {
  const activeMembers = SEED_MEMBERS.length

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Operations Dashboard</h1>
        <p className="text-sm text-white/40 mt-0.5">Friday, April 11, 2026 — Live View</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader className="pb-0">
            <CardTitle className="text-xs font-medium text-white/40 uppercase tracking-wider">
              Today&apos;s Revenue
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-bold text-white">$3,740</div>
            <div className="text-xs text-white/30 mt-1">6 sessions · 8.3 hrs billed</div>
          </CardContent>
        </Card>

        <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader className="pb-0">
            <CardTitle className="text-xs font-medium text-white/40 uppercase tracking-wider">
              Rigs in Use
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-bold text-white">
              6<span className="text-white/30 font-normal">/8</span>
            </div>
            <div className="text-xs text-white/30 mt-1">1 maintenance · 1 available</div>
          </CardContent>
        </Card>

        <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader className="pb-0">
            <CardTitle className="text-xs font-medium text-white/40 uppercase tracking-wider">
              Active Members
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-bold text-white">{activeMembers}</div>
            <div className="text-xs text-white/30 mt-1">5 Elite · 8 Pro · 7 Standard</div>
          </CardContent>
        </Card>

        <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader className="pb-0">
            <CardTitle className="text-xs font-medium text-white/40 uppercase tracking-wider">
              Utilization
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-bold text-white">
              67%
              <span className="text-sm font-normal text-green-400 ml-2">+2%</span>
            </div>
            <div className="text-xs text-white/30 mt-1">Target: 65% · On track</div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart + Rig Status */}
      <div className="grid grid-cols-5 gap-4">
        {/* Revenue Chart */}
        <Card className="col-span-3 bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-white">Monthly Revenue</CardTitle>
            <div className="text-xs text-white/30">Last 6 months</div>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-40 mt-2">
              {MONTHLY_REVENUE.map((m) => {
                const pct = (m.value / MAX_REV) * 100
                const isCurrentMonth = m.month === 'Apr'
                return (
                  <div key={m.month} className="flex flex-col items-center gap-2 flex-1">
                    <div className="text-[10px] text-white/40 font-mono tabular-nums">
                      {formatCurrency(m.value)}
                    </div>
                    <div className="w-full flex items-end" style={{ height: '96px' }}>
                      <div
                        className="w-full transition-all"
                        style={{
                          height: `${pct}%`,
                          backgroundColor: isCurrentMonth ? '#C1272D' : '#C1272D60',
                          minHeight: '4px',
                        }}
                      />
                    </div>
                    <div
                      className={`text-[11px] font-medium ${isCurrentMonth ? 'text-white' : 'text-white/40'}`}
                    >
                      {m.month}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-white/30">
              <span>YTD Total: $543,260</span>
              <span>Avg/month: $90,543</span>
            </div>
          </CardContent>
        </Card>

        {/* Rig Status */}
        <Card className="col-span-2 bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-white">Rig Status</CardTitle>
            <div className="text-xs text-white/30">Live · 2:14 PM</div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {RIGS.map((rig) => {
                const cfg = RIG_STATUS_CONFIG[rig.status]
                return (
                  <div
                    key={rig.id}
                    className="flex items-center gap-2 px-3 py-2.5 rounded border border-white/5"
                    style={{ backgroundColor: '#111111' }}
                  >
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: cfg.dot }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-white leading-none">
                        Rig {rig.id}
                      </div>
                      <div className={`text-[10px] mt-0.5 truncate ${cfg.text}`}>
                        {rig.member ?? cfg.label}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-3 gap-2 text-center">
              {([['in-use', '6'], ['available', '1'], ['maintenance', '1']] as const).map(([status, count]) => (
                <div key={status}>
                  <div
                    className="text-lg font-bold"
                    style={{ color: RIG_STATUS_CONFIG[status].dot }}
                  >
                    {count}
                  </div>
                  <div className="text-[10px] text-white/30 capitalize">{RIG_STATUS_CONFIG[status].label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule + Recent Members */}
      <div className="grid grid-cols-5 gap-4">
        {/* Today's Schedule */}
        <Card className="col-span-3 bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-white">Today&apos;s Bookings</CardTitle>
            <div className="text-xs text-white/30">8 sessions scheduled</div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {TODAY_BOOKINGS.map((booking, i) => {
                const cfg = BOOKING_STATUS_CONFIG[booking.status as keyof typeof BOOKING_STATUS_CONFIG]
                return (
                  <div
                    key={i}
                    className="grid grid-cols-[64px_1fr_60px_64px] items-center gap-3 px-3 py-2 rounded"
                    style={{
                      backgroundColor:
                        booking.status === 'active' ? '#C1272D10' : '#11111180',
                    }}
                  >
                    <span className="text-xs font-mono text-white/60">{booking.time}</span>
                    <span className="text-sm font-medium text-white">{booking.member}</span>
                    <span className="text-xs text-white/40 text-center">Rig {booking.rig}</span>
                    <span className={`text-xs text-right font-medium ${cfg.color}`}>
                      {cfg.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Members */}
        <Card className="col-span-2 bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-white">Recent Signups</CardTitle>
            <div className="text-xs text-white/30">Latest members</div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {RECENT_MEMBERS.map((member) => (
                <div key={member.id} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: '#C1272D30', color: '#C1272D' }}
                  >
                    {member.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white leading-none truncate">
                      {member.name}
                    </div>
                    <div className="text-[11px] text-white/40 mt-0.5">
                      Joined {new Date(member.joinedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide shrink-0"
                    style={
                      member.tier === 'elite'
                        ? { backgroundColor: '#C1272D20', color: '#C1272D' }
                        : member.tier === 'pro'
                        ? { backgroundColor: '#1e3a5f', color: '#60a5fa' }
                        : { backgroundColor: '#1f1f1f', color: '#9ca3af' }
                    }
                  >
                    {TIER_LABELS[member.tier]}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-white/5">
              <a
                href="/admin/members"
                className="text-xs font-medium transition-colors"
                style={{ color: '#C1272D' }}
              >
                View all members →
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
