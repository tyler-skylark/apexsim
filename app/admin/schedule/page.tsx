'use client'

import { useState } from 'react'
import { SEED_MEMBERS } from '@/lib/seed-data'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// Operating hours: 10am to 8pm (slots = hour start)
const HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]

function formatHour(h: number): string {
  if (h === 12) return '12pm'
  if (h < 12) return `${h}am`
  return `${h - 12}pm`
}

type CellStatus = 'booked' | 'available' | 'closed'

interface BookingCell {
  status: CellStatus
  memberName?: string
}

// Deterministic pseudo-random using day+rig+hour to achieve ~65% utilization
function generateSchedule(): Record<string, BookingCell> {
  const cells: Record<string, BookingCell> = {}
  const memberNames = SEED_MEMBERS.map((m) => m.name)

  // Utilization targets by day
  const dayUtilization: Record<string, number> = {
    Mon: 0.55,
    Tue: 0.60,
    Wed: 0.65,
    Thu: 0.65,
    Fri: 0.75,
    Sat: 0.80,
    Sun: 0.70,
  }

  // Seed table for determinism (day × rig × hour)
  const seed = (day: number, rig: number, hour: number): number => {
    const v = (day * 37 + rig * 17 + hour * 7 + day * rig + rig * hour) % 100
    return v / 100
  }

  DAYS.forEach((day, dayIdx) => {
    const util = dayUtilization[day]
    for (let rig = 1; rig <= 8; rig++) {
      HOURS.forEach((hour) => {
        const key = `${day}-${rig}-${hour}`
        const s = seed(dayIdx, rig, hour)

        if (s < util) {
          // booked
          const memberIdx = Math.floor((dayIdx * 13 + rig * 7 + hour * 3) % memberNames.length)
          cells[key] = { status: 'booked', memberName: memberNames[memberIdx] }
        } else {
          cells[key] = { status: 'available' }
        }
      })
    }
  })

  return cells
}

const SCHEDULE = generateSchedule()

function getCellKey(day: string, rig: number, hour: number) {
  return `${day}-${rig}-${hour}`
}

function getCell(day: string, rig: number, hour: number): BookingCell {
  return SCHEDULE[getCellKey(day, rig, hour)] ?? { status: 'available' }
}

// Compute utilization stats
function computeStats(day: string) {
  let booked = 0
  const total = 8 * HOURS.length
  for (let rig = 1; rig <= 8; rig++) {
    HOURS.forEach((hour) => {
      if (getCell(day, rig, hour).status === 'booked') booked++
    })
  }
  return { booked, total, pct: Math.round((booked / total) * 100) }
}

export default function SchedulePage() {
  const [selectedDay, setSelectedDay] = useState('Mon')
  const [hoveredCell, setHoveredCell] = useState<string | null>(null)

  const stats = computeStats(selectedDay)
  const overallStats = DAYS.map((d) => ({ day: d, ...computeStats(d) }))
  const overallUtil = Math.round(
    overallStats.reduce((acc, s) => acc + s.pct, 0) / DAYS.length
  )

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Schedule</h1>
          <p className="text-sm text-white/40 mt-0.5">
            Week of April 7–13, 2026 · {overallUtil}% avg utilization
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-white/50">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 inline-block" style={{ backgroundColor: '#C12026' }} />
            Booked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 inline-block" style={{ backgroundColor: '#14532d' }} />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 inline-block" style={{ backgroundColor: '#1f2937' }} />
            Closed
          </span>
        </div>
      </div>

      {/* Day Selector + Utilization Bar */}
      <div className="flex items-stretch gap-0 border border-white/10 rounded overflow-hidden w-fit">
        {DAYS.map((day) => {
          const s = computeStats(day)
          const isActive = selectedDay === day
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className="flex flex-col items-center px-5 py-3 text-xs transition-colors border-r border-white/10 last:border-r-0 min-w-[72px]"
              style={{
                backgroundColor: isActive ? '#C12026' : '#0d0d0d',
                color: isActive ? 'white' : 'rgba(255,255,255,0.4)',
              }}
            >
              <span className={`font-semibold ${isActive ? 'text-white' : ''}`}>{day}</span>
              <span
                className="mt-0.5 font-mono tabular-nums"
                style={{ color: isActive ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.25)' }}
              >
                {s.pct}%
              </span>
            </button>
          )
        })}
      </div>

      {/* Schedule Grid */}
      <div className="overflow-auto">
        <div
          className="border border-white/10 overflow-hidden"
          style={{ backgroundColor: '#0d0d0d', minWidth: '800px' }}
        >
          {/* Header row: Time columns */}
          <div
            className="grid border-b border-white/10"
            style={{
              gridTemplateColumns: `80px repeat(${HOURS.length}, 1fr)`,
            }}
          >
            <div
              className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-widest text-white/20 border-r border-white/10"
              style={{ backgroundColor: '#0a0a0a' }}
            >
              Rig
            </div>
            {HOURS.map((h) => (
              <div
                key={h}
                className="px-2 py-2.5 text-[11px] font-medium text-center text-white/40 border-r border-white/10 last:border-r-0"
                style={{ backgroundColor: '#0a0a0a' }}
              >
                {formatHour(h)}
              </div>
            ))}
          </div>

          {/* Rig rows */}
          {Array.from({ length: 8 }, (_, i) => i + 1).map((rig) => {
            let rigBooked = 0
            HOURS.forEach((h) => {
              if (getCell(selectedDay, rig, h).status === 'booked') rigBooked++
            })
            const rigUtil = Math.round((rigBooked / HOURS.length) * 100)

            return (
              <div
                key={rig}
                className="grid border-b border-white/10 last:border-b-0"
                style={{ gridTemplateColumns: `80px repeat(${HOURS.length}, 1fr)` }}
              >
                {/* Rig label */}
                <div
                  className="flex flex-col justify-center px-3 py-2 border-r border-white/10"
                  style={{ backgroundColor: '#0a0a0a' }}
                >
                  <span className="text-xs font-bold text-white">Rig {rig}</span>
                  <span
                    className="text-[10px] tabular-nums mt-0.5"
                    style={{ color: rigUtil >= 70 ? '#C12026' : 'rgba(255,255,255,0.3)' }}
                  >
                    {rigUtil}%
                  </span>
                </div>

                {/* Hour cells */}
                {HOURS.map((hour) => {
                  const cell = getCell(selectedDay, rig, hour)
                  const key = getCellKey(selectedDay, rig, hour)
                  const isHovered = hoveredCell === key

                  let cellBg: string
                  let cellBorder: string
                  if (cell.status === 'booked') {
                    cellBg = isHovered ? '#9b1e23' : '#C12026'
                    cellBorder = '#8b1a1f'
                  } else if (cell.status === 'available') {
                    cellBg = isHovered ? '#166534' : '#14532d'
                    cellBorder = '#15803d30'
                  } else {
                    cellBg = '#111827'
                    cellBorder = 'transparent'
                  }

                  return (
                    <div
                      key={hour}
                      className="relative border-r border-white/5 last:border-r-0 cursor-pointer transition-all"
                      style={{
                        backgroundColor: cellBg,
                        borderBottom: `1px solid ${cellBorder}`,
                        height: '48px',
                      }}
                      onMouseEnter={() => setHoveredCell(key)}
                      onMouseLeave={() => setHoveredCell(null)}
                      title={
                        cell.status === 'booked'
                          ? `${cell.memberName} · Rig ${rig} · ${formatHour(hour)}`
                          : cell.status === 'available'
                          ? `Available · Rig ${rig} · ${formatHour(hour)}`
                          : 'Closed'
                      }
                    >
                      {cell.status === 'booked' && isHovered && cell.memberName && (
                        <div className="absolute inset-0 flex items-center justify-center px-1">
                          <span className="text-[9px] text-white/90 text-center leading-tight font-medium truncate">
                            {cell.memberName.split(' ')[0]}
                          </span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      {/* Day Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div
          className="rounded border border-white/5 px-4 py-3"
          style={{ backgroundColor: '#0d0d0d' }}
        >
          <div className="text-xs text-white/40 uppercase tracking-wider mb-1">
            {DAY_FULL[DAYS.indexOf(selectedDay)]}
          </div>
          <div className="text-xl font-bold text-white">{stats.pct}%</div>
          <div className="text-xs text-white/30 mt-0.5">utilization</div>
        </div>
        <div
          className="rounded border border-white/5 px-4 py-3"
          style={{ backgroundColor: '#0d0d0d' }}
        >
          <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Booked Slots</div>
          <div className="text-xl font-bold text-white">{stats.booked}</div>
          <div className="text-xs text-white/30 mt-0.5">of {stats.total} total</div>
        </div>
        <div
          className="rounded border border-white/5 px-4 py-3"
          style={{ backgroundColor: '#0d0d0d' }}
        >
          <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Est. Revenue</div>
          <div className="text-xl font-bold" style={{ color: '#C12026' }}>
            ${(stats.booked * 55).toLocaleString()}
          </div>
          <div className="text-xs text-white/30 mt-0.5">at $55/hr blended</div>
        </div>
        <div
          className="rounded border border-white/5 px-4 py-3"
          style={{ backgroundColor: '#0d0d0d' }}
        >
          <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Available Slots</div>
          <div className="text-xl font-bold text-white">{stats.total - stats.booked}</div>
          <div className="text-xs text-white/30 mt-0.5">open to book</div>
        </div>
      </div>

      {/* Weekly Utilization Mini-bars */}
      <div
        className="rounded border border-white/5 px-5 py-4"
        style={{ backgroundColor: '#0d0d0d' }}
      >
        <div className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">
          Weekly Utilization Overview
        </div>
        <div className="flex items-end gap-3 h-16">
          {overallStats.map((s) => {
            const isActive = s.day === selectedDay
            return (
              <div
                key={s.day}
                className="flex flex-col items-center gap-1.5 flex-1 cursor-pointer"
                onClick={() => setSelectedDay(s.day)}
              >
                <span
                  className="text-[10px] font-mono tabular-nums"
                  style={{ color: isActive ? 'white' : 'rgba(255,255,255,0.3)' }}
                >
                  {s.pct}%
                </span>
                <div className="w-full" style={{ height: '40px', display: 'flex', alignItems: 'flex-end' }}>
                  <div
                    className="w-full transition-all"
                    style={{
                      height: `${s.pct}%`,
                      backgroundColor: isActive ? '#C12026' : '#C1202650',
                      minHeight: '3px',
                    }}
                  />
                </div>
                <span
                  className="text-[10px] font-medium"
                  style={{ color: isActive ? 'white' : 'rgba(255,255,255,0.4)' }}
                >
                  {s.day}
                </span>
              </div>
            )
          })}
        </div>
        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-white/30">
          <span>Week avg: {overallUtil}%</span>
          <span>
            Target: 65% ·{' '}
            <span style={{ color: overallUtil >= 65 ? '#22c55e' : '#C12026' }}>
              {overallUtil >= 65 ? 'On track' : 'Below target'}
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}
