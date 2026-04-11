// ─── Types ───────────────────────────────────────────────────────────────────

export type RigStatus = 'available' | 'booked' | 'maintenance'

export interface Rig {
  id: number
  name: string
  status: RigStatus
  features: string[]
}

export interface TimeSlot {
  id: string
  time: string
  available: boolean
  rigId: number
}

// ─── Rigs ────────────────────────────────────────────────────────────────────

export const RIGS: Rig[] = [
  {
    id: 1,
    name: 'Rig Alpha',
    status: 'available',
    features: ['6-DOF Motion Platform', 'Triple 32" 4K Screens', 'Direct Drive Wheel', 'Load Cell Pedals'],
  },
  {
    id: 2,
    name: 'Rig Beta',
    status: 'available',
    features: ['6-DOF Motion Platform', 'Triple 32" 4K Screens', 'Direct Drive Wheel', 'Sequential Shifter'],
  },
  {
    id: 3,
    name: 'Rig Gamma',
    status: 'available',
    features: ['3-DOF Motion Platform', 'Triple 27" Screens', 'Direct Drive Wheel', 'Load Cell Pedals'],
  },
  {
    id: 4,
    name: 'Rig Delta',
    status: 'available',
    features: ['3-DOF Motion Platform', 'Triple 27" Screens', 'Direct Drive Wheel', 'H-Pattern Shifter'],
  },
  {
    id: 5,
    name: 'Rig Epsilon',
    status: 'available',
    features: ['6-DOF Motion Platform', '49" Ultrawide Screen', 'Direct Drive Wheel', 'Load Cell Pedals'],
  },
  {
    id: 6,
    name: 'Rig Zeta',
    status: 'available',
    features: ['3-DOF Motion Platform', '49" Ultrawide Screen', 'Belt-Drive Wheel', 'Load Cell Pedals'],
  },
  {
    id: 7,
    name: 'Rig Eta',
    status: 'available',
    features: ['Full-Motion Platform', 'Triple 32" 4K Screens', 'Direct Drive Wheel', 'Tactile Transducers'],
  },
  {
    id: 8,
    name: 'Rig Theta',
    status: 'maintenance',
    features: ['6-DOF Motion Platform', 'Triple 32" 4K Screens', 'Direct Drive Wheel', 'Load Cell Pedals'],
  },
]

// ─── Schedule Constants ───────────────────────────────────────────────────────

/** Business hours: 10:00 AM – 8:00 PM (last slot starts at 7 PM) */
export const OPEN_HOUR = 10
export const CLOSE_HOUR = 20 // exclusive — last bookable hour start is 19:00

export const RATE_PER_HOUR = 55

/** Days the lounge operates: 2=Tuesday … 0=Sunday (JS day-of-week) */
const OPEN_DAYS_OF_WEEK = new Set([2, 3, 4, 5, 6, 0]) // Tue–Sun

// ─── Week Generation ──────────────────────────────────────────────────────────

/**
 * Returns an array of Date objects for the current operating week (Tue–Sun).
 * If today is Monday, we return the upcoming week starting Tuesday.
 */
export function getCurrentWeekDays(): Date[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const days: Date[] = []

  // Find the most recent or upcoming Tuesday as anchor
  const dow = today.getDay() // 0=Sun,1=Mon,...,6=Sat
  // Days since last Tuesday (treat Sun as +5 from prev Tue, Mon as +6)
  const daysSinceTuesday = dow === 0 ? 6 : dow === 1 ? 7 : dow - 2
  const tuesday = new Date(today)
  tuesday.setDate(today.getDate() - daysSinceTuesday)

  for (let i = 0; i < 6; i++) {
    const d = new Date(tuesday)
    d.setDate(tuesday.getDate() + i)
    days.push(d)
  }

  return days
}

// ─── Seeded Pseudo-Random ────────────────────────────────────────────────────

/** Deterministic LCG so the "booked" pattern is stable across renders. */
function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000
  return x - Math.floor(x)
}

// ─── Slot Generation ─────────────────────────────────────────────────────────

/**
 * Generate all 1-hour time slots for a given day and rig.
 * ~60% of slots are pre-marked as booked via deterministic seeding.
 * Slots in the past (today, before current hour) are also marked unavailable.
 */
export function generateSlotsForDayAndRig(date: Date, rig: Rig): TimeSlot[] {
  const slots: TimeSlot[] = []
  const now = new Date()
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  if (rig.status === 'maintenance') return []

  for (let hour = OPEN_HOUR; hour < CLOSE_HOUR; hour++) {
    const slotDate = new Date(date)
    slotDate.setHours(hour, 0, 0, 0)

    const id = `${date.toISOString().slice(0, 10)}-rig${rig.id}-${hour}`
    const timeLabel = formatHour(hour)

    // Past slots are unavailable
    if (isToday && hour <= now.getHours()) {
      slots.push({ id, time: timeLabel, available: false, rigId: rig.id })
      continue
    }

    // Seed: combine date string + rig id + hour for unique stable value
    const dateInt = parseInt(date.toISOString().slice(0, 10).replace(/-/g, ''), 10)
    const seed = dateInt + rig.id * 100 + hour
    const rand = seededRandom(seed)

    // ~60% booked
    const available = rand > 0.6

    slots.push({ id, time: timeLabel, available, rigId: rig.id })
  }

  return slots
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function formatHour(hour: number): string {
  const period = hour >= 12 ? 'PM' : 'AM'
  const display = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
  return `${display}:00 ${period}`
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function isDateOpen(date: Date): boolean {
  return OPEN_DAYS_OF_WEEK.has(date.getDay())
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

/**
 * Returns true if a contiguous block of `duration` hours starting at `startSlot`
 * is fully available within the provided slot list.
 */
export function isBlockAvailable(slots: TimeSlot[], startSlot: TimeSlot, duration: number): boolean {
  const slotIndex = slots.findIndex(s => s.id === startSlot.id)
  if (slotIndex === -1) return false
  for (let i = 0; i < duration; i++) {
    const s = slots[slotIndex + i]
    if (!s || !s.available) return false
  }
  return true
}
