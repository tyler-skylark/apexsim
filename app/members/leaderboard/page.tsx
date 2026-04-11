'use client'

import { useState, useMemo } from 'react'
import {
  LEADERBOARD_DATA,
  TIER_BADGE_COLORS,
  TIER_LABELS,
  LeaderboardEntry,
  MemberTier,
} from '@/lib/seed-data'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

// ─── helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const TIER_OPTIONS: { value: MemberTier | 'all'; label: string }[] = [
  { value: 'all', label: 'All Tiers' },
  { value: 'elite', label: 'Elite' },
  { value: 'pro', label: 'Pro' },
  { value: 'standard', label: 'Standard' },
  { value: 'session', label: 'Session' },
]

const ALL_TRACKS = Array.from(new Set(LEADERBOARD_DATA.map((e) => e.track))).sort()
const ALL_CARS = Array.from(new Set(LEADERBOARD_DATA.map((e) => e.car))).sort()

// ─── rank styling ─────────────────────────────────────────────────────────────

const RANK_STYLES: Record<number, { label: string; color: string; bg: string; ring: string }> = {
  1: { label: 'P1', color: 'text-[#C12026]', bg: 'bg-[#C12026]/10', ring: 'ring-[#C12026]/40' },
  2: { label: 'P2', color: 'text-[#C0C0C0]', bg: 'bg-white/5', ring: 'ring-white/20' },
  3: { label: 'P3', color: 'text-[#CD7F32]', bg: 'bg-[#CD7F32]/10', ring: 'ring-[#CD7F32]/30' },
}

function rankStyle(rank: number) {
  return (
    RANK_STYLES[rank] ?? {
      label: `P${rank}`,
      color: 'text-zinc-400',
      bg: 'bg-transparent',
      ring: 'ring-transparent',
    }
  )
}

// ─── podium card ──────────────────────────────────────────────────────────────

function PodiumCard({ entry, position }: { entry: LeaderboardEntry; position: 1 | 2 | 3 }) {
  const rs = rankStyle(position)
  const isFirst = position === 1

  const podiumHeight = {
    1: 'pt-0',
    2: 'pt-6',
    3: 'pt-10',
  }[position]

  const medalIcon = {
    1: '🏆',
    2: '🥈',
    3: '🥉',
  }[position]

  return (
    <div className={`flex flex-col items-center ${podiumHeight}`}>
      <div
        className={`relative w-full rounded-xl border ring-1 ${rs.ring} ${rs.bg} border-white/10 p-5 flex flex-col items-center gap-3 ${
          isFirst ? 'border-[#C12026]/30' : ''
        }`}
      >
        {/* Position badge */}
        <div
          className={`absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center text-sm font-black ring-2 ${rs.ring} ${rs.bg} ${rs.color} bg-[#0a0a0a]`}
        >
          {position}
        </div>

        <span className="text-xl">{medalIcon}</span>

        <Avatar className={`${isFirst ? 'w-16 h-16' : 'w-12 h-12'} ring-2 ${rs.ring}`}>
          <AvatarImage src={entry.avatar} alt={entry.name} />
          <AvatarFallback className="bg-zinc-800 text-white text-sm font-bold">
            {getInitials(entry.name)}
          </AvatarFallback>
        </Avatar>

        <div className="text-center">
          <p className={`font-bold ${isFirst ? 'text-base' : 'text-sm'} text-white leading-tight`}>
            {entry.name}
          </p>
          <p className="text-zinc-500 text-xs mt-0.5">@{entry.username}</p>
        </div>

        <Badge className={`text-xs ${TIER_BADGE_COLORS[entry.tier]}`}>
          {TIER_LABELS[entry.tier]}
        </Badge>

        <div className="text-center">
          <p className={`font-mono font-black ${isFirst ? 'text-2xl' : 'text-xl'} ${rs.color} tracking-tight`}>
            {entry.fastestLap}
          </p>
          <p className="text-zinc-500 text-xs mt-0.5 truncate max-w-[120px]">{entry.track}</p>
        </div>

        <div className="flex gap-3 text-xs text-zinc-400 w-full justify-center border-t border-white/5 pt-3">
          <span>
            <span className="text-white font-semibold">{entry.wins}</span> W
          </span>
          <span>
            <span className="text-white font-semibold">{entry.podiums}</span> POD
          </span>
          <span>
            <span className="text-white font-semibold">{entry.points.toLocaleString()}</span> PTS
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── table row (desktop) ──────────────────────────────────────────────────────

function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  const rs = rankStyle(entry.rank)
  return (
    <tr
      className={`border-b border-white/5 transition-colors hover:bg-white/[0.03] ${
        entry.rank <= 3 ? rs.bg : ''
      }`}
    >
      {/* Rank */}
      <td className="pl-4 pr-2 py-3 w-12">
        <span className={`font-black text-sm tabular-nums ${rs.color}`}>{entry.rank}</span>
      </td>

      {/* Driver */}
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8 ring-1 ring-white/10">
            <AvatarImage src={entry.avatar} alt={entry.name} />
            <AvatarFallback className="bg-zinc-800 text-white text-xs font-bold">
              {getInitials(entry.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">{entry.name}</p>
            <p className="text-zinc-500 text-xs">@{entry.username}</p>
          </div>
          <Badge className={`text-xs ml-1 hidden sm:inline-flex ${TIER_BADGE_COLORS[entry.tier]}`}>
            {TIER_LABELS[entry.tier]}
          </Badge>
        </div>
      </td>

      {/* Lap time */}
      <td className="px-4 py-3 text-right">
        <span className={`font-mono font-black text-base tabular-nums ${rs.color}`}>
          {entry.fastestLap}
        </span>
      </td>

      {/* Track */}
      <td className="px-4 py-3 hidden md:table-cell">
        <span className="text-zinc-300 text-sm truncate block max-w-[180px]">{entry.track}</span>
      </td>

      {/* Car */}
      <td className="px-4 py-3 hidden lg:table-cell">
        <span className="text-zinc-400 text-xs truncate block max-w-[160px]">{entry.car}</span>
      </td>

      {/* Points */}
      <td className="px-4 py-3 text-right hidden sm:table-cell">
        <span className="text-white font-semibold text-sm tabular-nums">
          {entry.points.toLocaleString()}
        </span>
      </td>

      {/* Wins / Podiums */}
      <td className="px-4 py-3 pr-4 text-right hidden sm:table-cell">
        <span className="text-zinc-300 text-sm tabular-nums">
          {entry.wins}
          <span className="text-zinc-600 mx-1">/</span>
          {entry.podiums}
        </span>
      </td>
    </tr>
  )
}

// ─── mobile card ──────────────────────────────────────────────────────────────

function MobileLeaderboardCard({ entry }: { entry: LeaderboardEntry }) {
  const rs = rankStyle(entry.rank)
  return (
    <div
      className={`flex items-center gap-3 p-4 rounded-xl border border-white/10 ${rs.bg} ring-1 ${rs.ring}`}
    >
      {/* Rank */}
      <div className="w-8 text-center shrink-0">
        <span className={`font-black text-lg tabular-nums ${rs.color}`}>{entry.rank}</span>
      </div>

      {/* Avatar */}
      <Avatar className="w-10 h-10 ring-1 ring-white/10 shrink-0">
        <AvatarImage src={entry.avatar} alt={entry.name} />
        <AvatarFallback className="bg-zinc-800 text-white text-xs font-bold">
          {getInitials(entry.name)}
        </AvatarFallback>
      </Avatar>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-white font-semibold text-sm leading-tight">{entry.name}</p>
          <Badge className={`text-xs ${TIER_BADGE_COLORS[entry.tier]}`}>
            {TIER_LABELS[entry.tier]}
          </Badge>
        </div>
        <p className="text-zinc-500 text-xs">@{entry.username}</p>
        <p className="text-zinc-500 text-xs mt-0.5 truncate">{entry.track} · {entry.car}</p>
      </div>

      {/* Lap time */}
      <div className="text-right shrink-0">
        <p className={`font-mono font-black text-base tabular-nums ${rs.color}`}>
          {entry.fastestLap}
        </p>
        <p className="text-zinc-500 text-xs tabular-nums mt-0.5">
          {entry.points.toLocaleString()} pts
        </p>
        <p className="text-zinc-600 text-xs">
          {entry.wins}W / {entry.podiums}P
        </p>
      </div>
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function LeaderboardPage() {
  const [trackFilter, setTrackFilter] = useState<string>('all')
  const [carFilter, setCarFilter] = useState<string>('all')
  const [tierFilter, setTierFilter] = useState<string>('all')

  const filtered = useMemo(() => {
    return LEADERBOARD_DATA.filter((e) => {
      if (trackFilter !== 'all' && e.track !== trackFilter) return false
      if (carFilter !== 'all' && e.car !== carFilter) return false
      if (tierFilter !== 'all' && e.tier !== tierFilter) return false
      return true
    })
  }, [trackFilter, carFilter, tierFilter])

  const podiumEntries = LEADERBOARD_DATA.slice(0, 3)
  const [p1, p2, p3] = podiumEntries
  const hasPodium = podiumEntries.length >= 3

  const isFiltered = trackFilter !== 'all' || carFilter !== 'all' || tierFilter !== 'all'

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">

        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Leaderboard
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C12026]/10 border border-[#C12026]/20 text-[#C12026] text-xs font-mono font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C12026] animate-pulse" />
                LIVE
              </span>
            </div>
            <p className="text-zinc-400 text-sm sm:text-base max-w-lg">
              Fastest drivers ranked by lap time across all tracks. Every tenth of a second counts.
            </p>
          </div>

          {/* API badge */}
          <div className="shrink-0">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 text-xs font-mono">
              <span className="text-[#C12026] font-semibold">GET</span>
              /api/leaderboard
            </span>
          </div>
        </div>

        {/* ── Podium (only shown when 3+ entries exist) ────────────────────── */}
        {hasPodium && (
          <div className="mb-10">
            <p className="text-zinc-600 text-xs font-semibold uppercase tracking-widest mb-6">
              Overall Podium
            </p>
            <div className="grid grid-cols-3 gap-3 sm:gap-4 items-end max-w-2xl mx-auto">
              {/* P2 left, P1 center elevated, P3 right */}
              <PodiumCard entry={p2} position={2} />
              <PodiumCard entry={p1} position={1} />
              <PodiumCard entry={p3} position={3} />
            </div>
          </div>
        )}

        {/* ── Filters ──────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap gap-3 mb-6 p-4 rounded-xl bg-zinc-900/60 border border-white/5">
          <div className="flex items-center gap-2 text-zinc-500 text-xs font-semibold uppercase tracking-wider mr-1">
            Filter
          </div>

          <Select value={trackFilter} onValueChange={(v) => setTrackFilter(v ?? 'all')}>
            <SelectTrigger className="w-[180px] bg-zinc-900 border-white/10 text-white text-sm h-9">
              <SelectValue placeholder="All Tracks" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-white/10 text-white">
              <SelectItem value="all" className="text-zinc-300 focus:bg-white/10 focus:text-white">
                All Tracks
              </SelectItem>
              {ALL_TRACKS.map((t) => (
                <SelectItem
                  key={t}
                  value={t}
                  className="text-zinc-300 focus:bg-white/10 focus:text-white"
                >
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={carFilter} onValueChange={(v) => setCarFilter(v ?? 'all')}>
            <SelectTrigger className="w-[200px] bg-zinc-900 border-white/10 text-white text-sm h-9">
              <SelectValue placeholder="All Cars" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-white/10 text-white">
              <SelectItem value="all" className="text-zinc-300 focus:bg-white/10 focus:text-white">
                All Cars
              </SelectItem>
              {ALL_CARS.map((c) => (
                <SelectItem
                  key={c}
                  value={c}
                  className="text-zinc-300 focus:bg-white/10 focus:text-white"
                >
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={tierFilter} onValueChange={(v) => setTierFilter(v ?? 'all')}>
            <SelectTrigger className="w-[140px] bg-zinc-900 border-white/10 text-white text-sm h-9">
              <SelectValue placeholder="All Tiers" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-white/10 text-white">
              {TIER_OPTIONS.map(({ value, label }) => (
                <SelectItem
                  key={value}
                  value={value}
                  className="text-zinc-300 focus:bg-white/10 focus:text-white"
                >
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isFiltered && (
            <button
              onClick={() => {
                setTrackFilter('all')
                setCarFilter('all')
                setTierFilter('all')
              }}
              className="ml-auto text-xs text-zinc-500 hover:text-white transition-colors underline underline-offset-2"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Result count */}
        <div className="flex items-center justify-between mb-3">
          <p className="text-zinc-600 text-xs">
            Showing{' '}
            <span className="text-zinc-300 font-semibold">{filtered.length}</span>{' '}
            {filtered.length === 1 ? 'driver' : 'drivers'}
            {isFiltered && ' (filtered)'}
          </p>
          <p className="text-zinc-700 text-xs font-mono hidden sm:block">
            sorted by fastest lap ↑
          </p>
        </div>

        {/* ── Desktop table ────────────────────────────────────────────────── */}
        {filtered.length > 0 ? (
          <>
            <div className="hidden md:block rounded-xl overflow-hidden border border-white/10 bg-zinc-950">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10 bg-zinc-900/80">
                    <th className="pl-4 pr-2 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider w-12">
                      #
                    </th>
                    <th className="px-2 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      Driver
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      Fastest Lap
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden md:table-cell">
                      Track
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden lg:table-cell">
                      Car
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden sm:table-cell">
                      Points
                    </th>
                    <th className="px-4 py-3 pr-4 text-right text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden sm:table-cell">
                      W / POD
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((entry) => (
                    <LeaderboardRow key={entry.memberId} entry={entry} />
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── Mobile card list ─────────────────────────────────────────── */}
            <div className="flex flex-col gap-2 md:hidden">
              {filtered.map((entry) => (
                <MobileLeaderboardCard key={entry.memberId} entry={entry} />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-zinc-600">
            {LEADERBOARD_DATA.length === 0 ? (
              <>
                <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center mb-4">
                  <span className="text-xl">🏁</span>
                </div>
                <p className="text-white/60 font-medium mb-1">No lap times yet</p>
                <p className="text-sm text-zinc-600 text-center max-w-xs">
                  Leaderboard rankings will appear once members log their first sessions.
                </p>
              </>
            ) : (
              <>
                <p className="text-4xl mb-3">—</p>
                <p className="text-sm">No drivers match the current filters.</p>
                <button
                  onClick={() => {
                    setTrackFilter('all')
                    setCarFilter('all')
                    setTierFilter('all')
                  }}
                  className="mt-3 text-xs text-[#C12026] hover:underline"
                >
                  Clear all filters
                </button>
              </>
            )}
          </div>
        )}

        {/* ── Footer note ──────────────────────────────────────────────────── */}
        <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-zinc-700 text-xs">
            Rankings based on single fastest lap. Updated in real time.
          </p>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-zinc-600">
              <span className="text-[#C12026] font-semibold">GET</span>
              /api/leaderboard
            </span>
            <span className="flex items-center gap-1.5 text-zinc-600">
              <span className="text-[#C12026] font-semibold">GET</span>
              /api/leaderboard/[id]
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
