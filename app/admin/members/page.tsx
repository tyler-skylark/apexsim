'use client'

import { useState, useMemo } from 'react'
import { X } from 'lucide-react'
import { SEED_MEMBERS, Member, MemberTier, TIER_LABELS } from '@/lib/seed-data'

type SortKey = 'name' | 'tier' | 'joinedDate' | 'totalSessions' | 'points' | 'status'
type SortDir = 'asc' | 'desc'

const TIER_ORDER: Record<MemberTier, number> = {
  elite: 0,
  pro: 1,
  standard: 2,
  session: 3,
}

const TIER_STYLE: Record<MemberTier, { bg: string; color: string }> = {
  elite: { bg: '#C1202620', color: '#C12026' },
  pro: { bg: '#1e3a5f', color: '#60a5fa' },
  standard: { bg: '#1f1f1f', color: '#9ca3af' },
  session: { bg: '#111', color: '#6b7280' },
}

const PAGE_SIZE = 10

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  return (
    <span className="ml-1 inline-flex flex-col gap-px">
      <span style={{ opacity: active && dir === 'asc' ? 1 : 0.25, fontSize: 8 }}>▲</span>
      <span style={{ opacity: active && dir === 'desc' ? 1 : 0.25, fontSize: 8 }}>▼</span>
    </span>
  )
}

type AddMemberForm = { name: string; email: string; tier: MemberTier }
const EMPTY_FORM: AddMemberForm = { name: '', email: '', tier: 'standard' }

export default function MembersPage() {
  const [search, setSearch] = useState('')
  const [tierFilter, setTierFilter] = useState<MemberTier | 'all'>('all')
  const [sortKey, setSortKey] = useState<SortKey>('joinedDate')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)
  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState<AddMemberForm>(EMPTY_FORM)
  const [addSaved, setAddSaved] = useState(false)
  const [viewMember, setViewMember] = useState<Member | null>(null)

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!addForm.name.trim() || !addForm.email.trim()) return
    // TODO: POST to /api/members when Supabase auth is wired up
    setAddSaved(true)
    setTimeout(() => {
      setAddSaved(false)
      setAddOpen(false)
      setAddForm(EMPTY_FORM)
    }, 2000)
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(1)
  }

  const filtered = useMemo(() => {
    let list = [...SEED_MEMBERS]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.username.toLowerCase().includes(q)
      )
    }

    if (tierFilter !== 'all') {
      list = list.filter((m) => m.tier === tierFilter)
    }

    list.sort((a, b) => {
      let cmp = 0
      switch (sortKey) {
        case 'name':
          cmp = a.name.localeCompare(b.name)
          break
        case 'tier':
          cmp = TIER_ORDER[a.tier] - TIER_ORDER[b.tier]
          break
        case 'joinedDate':
          cmp = new Date(a.joinedDate).getTime() - new Date(b.joinedDate).getTime()
          break
        case 'totalSessions':
          cmp = a.totalSessions - b.totalSessions
          break
        case 'points':
          cmp = a.points - b.points
          break
        case 'status':
          cmp = (a.isMember ? 0 : 1) - (b.isMember ? 0 : 1)
          break
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

    return list
  }, [search, tierFilter, sortKey, sortDir])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const thClass =
    'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-white/40 select-none cursor-pointer hover:text-white/70 transition-colors whitespace-nowrap'
  const tdClass = 'px-4 py-3 text-sm text-white/80'

  return (
    <div className="p-6 space-y-5">
      {/* Add Member Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setAddOpen(false)}>
          <div
            className="relative w-full max-w-md rounded-xl border border-white/10 p-6 shadow-2xl"
            style={{ backgroundColor: '#0d0d0d' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-white">Add Member</h2>
              <button onClick={() => setAddOpen(false)} className="text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={addForm.name}
                  onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="First Last"
                  className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#C12026]/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={addForm.email}
                  onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="member@example.com"
                  className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#C12026]/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">Membership Tier</label>
                <select
                  value={addForm.tier}
                  onChange={(e) => setAddForm((f) => ({ ...f, tier: e.target.value as MemberTier }))}
                  className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C12026]/50 transition-colors"
                >
                  <option value="elite">Elite</option>
                  <option value="pro">Pro</option>
                  <option value="standard">Standard</option>
                  <option value="session">Session</option>
                </select>
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded text-sm font-semibold text-white transition-colors"
                  style={{ backgroundColor: addSaved ? '#166534' : '#C12026' }}
                >
                  {addSaved ? 'Member Added ✓' : 'Add Member'}
                </button>
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded text-sm font-medium text-white/50 hover:text-white border border-white/10 transition-colors"
                >
                  Cancel
                </button>
              </div>
              {addSaved && (
                <p className="text-xs text-white/40 text-center">
                  Member will appear here once Supabase auth is connected.
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* View Member Drawer */}
      {viewMember && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70" onClick={() => setViewMember(null)}>
          <div
            className="relative w-full max-w-sm rounded-xl border border-white/10 p-6 shadow-2xl"
            style={{ backgroundColor: '#0d0d0d' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-white">Member Profile</h2>
              <button onClick={() => setViewMember(null)} className="text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-3 mb-5">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                style={{ backgroundColor: '#C1202620', color: '#C12026' }}
              >
                {viewMember.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div>
                <p className="text-white font-semibold">{viewMember.name}</p>
                <p className="text-white/40 text-xs font-mono">@{viewMember.username}</p>
              </div>
            </div>
            <div className="space-y-2.5 text-sm">
              {[
                ['Tier', TIER_LABELS[viewMember.tier]],
                ['Status', viewMember.isMember ? 'Active' : 'Inactive'],
                ['Joined', new Date(viewMember.joinedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })],
                ['Total Sessions', String(viewMember.totalSessions)],
                ['Points', viewMember.points.toLocaleString()],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <span className="text-white/40">{label}</span>
                  <span className="text-white font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Members</h1>
          <p className="text-sm text-white/40 mt-0.5">{SEED_MEMBERS.length} total members</p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="px-4 py-2 text-sm font-semibold text-white rounded transition-colors"
          style={{ backgroundColor: '#C12026' }}
        >
          + Add Member
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
          >
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Search name or username..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="w-full pl-8 pr-3 py-2 text-sm bg-[#0d0d0d] border border-white/10 text-white placeholder-white/30 rounded outline-none focus:border-white/30 transition-colors"
          />
        </div>

        <select
          value={tierFilter}
          onChange={(e) => { setTierFilter(e.target.value as MemberTier | 'all'); setPage(1) }}
          className="px-3 py-2 text-sm bg-[#0d0d0d] border border-white/10 text-white rounded outline-none focus:border-white/30 transition-colors cursor-pointer"
        >
          <option value="all">All Tiers</option>
          <option value="elite">Elite</option>
          <option value="pro">Pro</option>
          <option value="standard">Standard</option>
          <option value="session">Session</option>
        </select>

        {(search || tierFilter !== 'all') && (
          <button
            onClick={() => { setSearch(''); setTierFilter('all'); setPage(1) }}
            className="text-xs text-white/40 hover:text-white/70 transition-colors px-2 py-2"
          >
            Clear filters
          </button>
        )}

        <div className="ml-auto text-xs text-white/30">
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg overflow-hidden border border-white/5" style={{ backgroundColor: '#0d0d0d' }}>
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5" style={{ backgroundColor: '#0a0a0a' }}>
              <th className={thClass} onClick={() => handleSort('name')}>
                Name <SortIcon active={sortKey === 'name'} dir={sortDir} />
              </th>
              <th className={`${thClass} hidden sm:table-cell`}>Username</th>
              <th className={thClass} onClick={() => handleSort('tier')}>
                Tier <SortIcon active={sortKey === 'tier'} dir={sortDir} />
              </th>
              <th className={thClass} onClick={() => handleSort('joinedDate')}>
                Joined <SortIcon active={sortKey === 'joinedDate'} dir={sortDir} />
              </th>
              <th className={thClass} onClick={() => handleSort('totalSessions')}>
                Sessions <SortIcon active={sortKey === 'totalSessions'} dir={sortDir} />
              </th>
              <th className={thClass} onClick={() => handleSort('points')}>
                Points <SortIcon active={sortKey === 'points'} dir={sortDir} />
              </th>
              <th className={thClass} onClick={() => handleSort('status')}>
                Status <SortIcon active={sortKey === 'status'} dir={sortDir} />
              </th>
              <th className={`${thClass} text-right cursor-default hover:text-white/40`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageData.map((member: Member, i: number) => {
              const tierStyle = TIER_STYLE[member.tier]
              return (
                <tr
                  key={member.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors"
                  style={i % 2 === 0 ? {} : { backgroundColor: '#0e0e0e' }}
                >
                  <td className={tdClass}>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                        style={{ backgroundColor: '#C1202620', color: '#C12026' }}
                      >
                        {member.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <span className="font-medium text-white">{member.name}</span>
                    </div>
                  </td>
                  <td className={`${tdClass} hidden sm:table-cell text-white/40 font-mono text-xs`}>
                    @{member.username}
                  </td>
                  <td className={tdClass}>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide"
                      style={{ backgroundColor: tierStyle.bg, color: tierStyle.color }}
                    >
                      {TIER_LABELS[member.tier]}
                    </span>
                  </td>
                  <td className={`${tdClass} text-white/50 tabular-nums`}>
                    {new Date(member.joinedDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: '2-digit',
                    })}
                  </td>
                  <td className={`${tdClass} tabular-nums text-right pr-6`}>
                    {member.totalSessions}
                  </td>
                  <td className={`${tdClass} tabular-nums font-mono text-right pr-6`}>
                    {member.points.toLocaleString()}
                  </td>
                  <td className={tdClass}>
                    <span className="flex items-center gap-1.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: member.isMember ? '#22c55e' : '#6b7280' }}
                      />
                      <span
                        className="text-xs"
                        style={{ color: member.isMember ? '#22c55e' : '#6b7280' }}
                      >
                        {member.isMember ? 'Active' : 'Inactive'}
                      </span>
                    </span>
                  </td>
                  <td className={`${tdClass} text-right`}>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setViewMember(member)}
                        className="text-xs text-white/40 hover:text-white transition-colors px-2 py-1 rounded hover:bg-white/5"
                      >
                        View
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {pageData.length === 0 && (
          <div className="py-12 text-center text-white/30 text-sm">
            No members match your filters.
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/30 text-xs">
            Page {page} of {totalPages} · showing {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-xs rounded border border-white/10 text-white/50 hover:text-white hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              style={{ backgroundColor: '#0d0d0d' }}
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="w-8 h-8 text-xs rounded border transition-colors"
                style={{
                  backgroundColor: p === page ? '#C12026' : '#0d0d0d',
                  borderColor: p === page ? '#C12026' : 'rgba(255,255,255,0.1)',
                  color: p === page ? 'white' : 'rgba(255,255,255,0.4)',
                }}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-xs rounded border border-white/10 text-white/50 hover:text-white hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              style={{ backgroundColor: '#0d0d0d' }}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
