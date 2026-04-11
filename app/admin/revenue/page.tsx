import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const REVENUE_STREAMS = [
  {
    label: 'Session Revenue',
    monthly: 74360,
    description: '8 rigs × 65% util × $55/hr × 260 hrs/month',
    color: '#C12026',
  },
  {
    label: 'Memberships',
    monthly: 15000,
    description: '100 members × $150/month avg',
    color: '#e05a5f',
  },
  {
    label: 'Events',
    monthly: 7200,
    description: 'Corporate events, leagues, tournaments',
    color: '#e8888c',
  },
  {
    label: 'Retail',
    monthly: 5000,
    description: 'Merchandise, accessories, gear',
    color: '#f0b6b8',
  },
]

const OPEX_ITEMS = [
  { label: 'Rent & Utilities', monthly: 14000 },
  { label: 'Staff (4 FTE)', monthly: 12000 },
  { label: 'Equipment Leases', monthly: 6000 },
  { label: 'Insurance', monthly: 2200 },
  { label: 'Software & Licenses', monthly: 1800 },
  { label: 'Marketing', monthly: 2500 },
  { label: 'Misc / Supplies', monthly: 1500 },
]

const TOTAL_REVENUE = REVENUE_STREAMS.reduce((acc, r) => acc + r.monthly, 0)
const TOTAL_OPEX = OPEX_ITEMS.reduce((acc, o) => acc + o.monthly, 0)
const EBITDA = TOTAL_REVENUE - TOTAL_OPEX
const EBITDA_MARGIN = ((EBITDA / TOTAL_REVENUE) * 100).toFixed(1)

const MONTHS_ELAPSED = 4 // Jan–Apr
const YTD_REVENUE = Math.round(TOTAL_REVENUE * MONTHS_ELAPSED * 0.94) // slight ramp-up
const ANNUAL_PROJECTION = Math.round(TOTAL_REVENUE * 12)

const MONTHLY_HISTORY = [
  { month: 'Oct', revenue: 62400, opex: 38200 },
  { month: 'Nov', revenue: 74200, opex: 38800 },
  { month: 'Dec', revenue: 89400, opex: 41200 },
  { month: 'Jan', revenue: 93100, opex: 39600 },
  { month: 'Feb', revenue: 86700, opex: 39100 },
  { month: 'Mar', revenue: 98300, opex: 40200 },
  { month: 'Apr', revenue: 101560, opex: 40000 },
]

function fmt(n: number) {
  return '$' + n.toLocaleString('en-US')
}

function fmtK(n: number) {
  return '$' + (n / 1000).toFixed(0) + 'K'
}

export default function RevenuePage() {
  const maxHistory = Math.max(...MONTHLY_HISTORY.map((m) => m.revenue))

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Revenue Model</h1>
        <p className="text-sm text-white/40 mt-0.5">Projected targets — Business plan projections, not actuals</p>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Target Monthly Revenue', value: fmt(TOTAL_REVENUE), sub: 'At full utilization', highlight: true },
          { label: 'Target Monthly OPEX', value: fmt(TOTAL_OPEX), sub: 'Operating expenses', highlight: false },
          { label: 'Target EBITDA', value: fmt(EBITDA), sub: `${EBITDA_MARGIN}% margin`, highlight: true },
          { label: 'Annual Run Rate', value: fmtK(ANNUAL_PROJECTION), sub: 'Projected at target', highlight: false },
        ].map((kpi) => (
          <Card key={kpi.label} className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
            <CardHeader className="pb-0">
              <CardTitle className="text-xs font-medium text-white/40 uppercase tracking-wider">
                {kpi.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2">
              <div
                className="text-2xl font-bold"
                style={{ color: kpi.highlight ? '#C12026' : 'white' }}
              >
                {kpi.value}
              </div>
              <div className="text-xs text-white/30 mt-1">{kpi.sub}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Breakdown + OPEX */}
      <div className="grid grid-cols-2 gap-4">
        {/* Revenue Streams */}
        <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-white">Revenue Breakdown</CardTitle>
            <div className="text-xs text-white/30">{fmt(TOTAL_REVENUE)}/month projected</div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {REVENUE_STREAMS.map((stream) => {
                const pct = (stream.monthly / TOTAL_REVENUE) * 100
                return (
                  <div key={stream.label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div>
                        <span className="text-sm font-medium text-white">{stream.label}</span>
                        <span className="text-xs text-white/30 ml-2">{stream.description}</span>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <span className="text-sm font-bold text-white">{fmt(stream.monthly)}</span>
                        <span className="text-xs text-white/40 ml-1.5">{pct.toFixed(0)}%</span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: stream.color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Total Monthly Revenue</span>
              <span className="text-base font-bold" style={{ color: '#C12026' }}>
                {fmt(TOTAL_REVENUE)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* OPEX */}
        <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-white">Operating Expenses</CardTitle>
            <div className="text-xs text-white/30">{fmt(TOTAL_OPEX)}/month projected</div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {OPEX_ITEMS.map((item) => {
                const pct = (item.monthly / TOTAL_OPEX) * 100
                return (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-white/70">{item.label}</span>
                        <span className="text-sm font-medium text-white tabular-nums">
                          {fmt(item.monthly)}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: '#4b5563' }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-white/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/50">Total OPEX</span>
                <span className="text-sm font-semibold text-white">{fmt(TOTAL_OPEX)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">EBITDA</span>
                <span className="text-base font-bold" style={{ color: '#22c55e' }}>
                  {fmt(EBITDA)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-white/30">
                <span>EBITDA Margin</span>
                <span>{EBITDA_MARGIN}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Historical Revenue vs OPEX */}
      <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-white">Revenue Model — Target Ramp</CardTitle>
          <div className="text-xs text-white/30">Projected trajectory — not live actuals</div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4 h-48">
            {MONTHLY_HISTORY.map((m) => {
              const revPct = (m.revenue / maxHistory) * 100
              const opexPct = (m.opex / maxHistory) * 100
              const ebitda = m.revenue - m.opex
              const isCurrent = m.month === 'Apr'
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                  <div className="text-[10px] text-white/30 font-mono tabular-nums">
                    {fmtK(ebitda)}
                  </div>
                  <div className="w-full flex items-end justify-center gap-1" style={{ height: '120px' }}>
                    {/* Revenue bar */}
                    <div
                      className="flex-1 transition-all"
                      style={{
                        height: `${revPct}%`,
                        backgroundColor: isCurrent ? '#C12026' : '#C1202650',
                        minHeight: '4px',
                      }}
                    />
                    {/* OPEX bar */}
                    <div
                      className="flex-1 transition-all"
                      style={{
                        height: `${opexPct}%`,
                        backgroundColor: isCurrent ? '#374151' : '#374151aa',
                        minHeight: '4px',
                      }}
                    />
                  </div>
                  <div
                    className={`text-[11px] font-medium ${isCurrent ? 'text-white' : 'text-white/40'}`}
                  >
                    {m.month}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-6 text-xs text-white/50">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-2 inline-block" style={{ backgroundColor: '#C12026' }} />
              Revenue
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-2 inline-block" style={{ backgroundColor: '#374151' }} />
              OPEX
            </span>
            <span className="ml-auto">
              YTD Revenue: {fmt(YTD_REVENUE)} · Annual Run Rate: {fmtK(ANNUAL_PROJECTION)}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* YTD Projection Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: 'YTD Revenue',
            value: fmt(YTD_REVENUE),
            sub: 'Jan – Apr 2026 target',
            change: 'Projected ramp figure',
            positive: true,
          },
          {
            label: 'Annual Projection',
            value: fmtK(ANNUAL_PROJECTION),
            sub: 'At current monthly run rate',
            change: 'On track for targets',
            positive: true,
          },
          {
            label: 'Annual EBITDA Proj.',
            value: fmtK(EBITDA * 12),
            sub: `${EBITDA_MARGIN}% margin maintained`,
            change: `${fmt(EBITDA)}/month net`,
            positive: true,
          },
        ].map((card) => (
          <Card key={card.label} className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
            <CardHeader className="pb-0">
              <CardTitle className="text-xs font-medium text-white/40 uppercase tracking-wider">
                {card.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="text-2xl font-bold text-white">{card.value}</div>
              <div className="text-xs text-white/30 mt-1">{card.sub}</div>
              <div
                className="text-xs font-medium mt-2"
                style={{ color: card.positive ? '#22c55e' : '#C12026' }}
              >
                {card.change}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
