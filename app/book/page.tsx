'use client'

import { useState, useReducer, useCallback } from 'react'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  RIGS,
  RATE_PER_HOUR,
  generateSlotsForDayAndRig,
  getCurrentWeekDays,
  formatDate,
  isSameDay,
  isBlockAvailable,
  type Rig,
  type TimeSlot,
} from '@/lib/booking-data'

// ─── State ────────────────────────────────────────────────────────────────────

type Step = 1 | 2 | 3

interface BookingState {
  step: Step
  selectedDate: Date | null
  selectedRig: Rig | null
  selectedSlot: TimeSlot | null
  duration: 1 | 2 | 3
}

type BookingAction =
  | { type: 'SELECT_DATE'; date: Date }
  | { type: 'SELECT_RIG'; rig: Rig }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'SELECT_SLOT'; slot: TimeSlot }
  | { type: 'SET_DURATION'; duration: 1 | 2 | 3 }
  | { type: 'RESET' }

function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case 'SELECT_DATE':
      return { ...state, selectedDate: action.date, selectedRig: null, selectedSlot: null }
    case 'SELECT_RIG':
      return { ...state, selectedRig: action.rig, selectedSlot: null }
    case 'NEXT_STEP':
      return { ...state, step: Math.min(state.step + 1, 3) as Step }
    case 'PREV_STEP':
      return { ...state, step: Math.max(state.step - 1, 1) as Step }
    case 'SELECT_SLOT':
      return { ...state, selectedSlot: action.slot }
    case 'SET_DURATION':
      return { ...state, duration: action.duration, selectedSlot: null }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

const initialState: BookingState = {
  step: 1,
  selectedDate: null,
  selectedRig: null,
  selectedSlot: null,
  duration: 1,
}

// ─── Stepper ─────────────────────────────────────────────────────────────────

const STEPS = [
  { number: 1, label: 'Date & Rig' },
  { number: 2, label: 'Time Slot' },
  { number: 3, label: 'Confirm & Pay' },
]

function StepIndicator({ currentStep }: { currentStep: Step }) {
  return (
    <div className="flex items-center gap-0 w-full max-w-md mx-auto mb-10 select-none">
      {STEPS.map((step, idx) => {
        const isComplete = currentStep > step.number
        const isActive = currentStep === step.number
        return (
          <div key={step.number} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-200 ${
                  isComplete
                    ? 'bg-[#C12026] border-[#C12026] text-white'
                    : isActive
                    ? 'bg-transparent border-[#C12026] text-[#C12026]'
                    : 'bg-transparent border-white/20 text-white/30'
                }`}
              >
                {isComplete ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  step.number
                )}
              </div>
              <span
                className={`text-xs font-medium uppercase tracking-wider ${
                  isActive ? 'text-white' : isComplete ? 'text-white/50' : 'text-white/25'
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-px mx-3 mb-5 transition-colors duration-200 ${
                  currentStep > step.number ? 'bg-[#C12026]/60' : 'bg-white/10'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Step 1: Date & Rig ───────────────────────────────────────────────────────

function Step1({
  state,
  dispatch,
  weekDays,
}: {
  state: BookingState
  dispatch: React.Dispatch<BookingAction>
  weekDays: Date[]
}) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const canProceed = state.selectedDate !== null && state.selectedRig !== null

  return (
    <div className="space-y-8">
      {/* Date selector */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
          Select Date
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {weekDays.map((day) => {
            const isPast = day < today
            const isSelected = state.selectedDate ? isSameDay(state.selectedDate, day) : false
            const dayName = day.toLocaleDateString('en-US', { weekday: 'short' })
            const dayNum = day.getDate()
            const monthName = day.toLocaleDateString('en-US', { month: 'short' })

            return (
              <button
                key={day.toISOString()}
                disabled={isPast}
                onClick={() => dispatch({ type: 'SELECT_DATE', date: day })}
                className={`flex flex-col items-center py-3 px-2 rounded-lg border transition-all duration-150 ${
                  isPast
                    ? 'border-white/5 text-white/20 cursor-not-allowed'
                    : isSelected
                    ? 'border-[#C12026] bg-[#C12026]/10 text-white'
                    : 'border-white/10 hover:border-white/30 text-white/70 hover:text-white'
                }`}
              >
                <span className="text-xs font-medium uppercase tracking-wider">{dayName}</span>
                <span className="text-xl font-bold mt-0.5 leading-none">{dayNum}</span>
                <span className="text-xs text-white/40 mt-0.5">{monthName}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Rig grid */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
          Select a Rig
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {RIGS.map((rig) => {
            const isBooked = rig.status === 'booked'
            const isMaintenance = rig.status === 'maintenance'
            const isUnavailable = isBooked || isMaintenance
            const isSelected = state.selectedRig?.id === rig.id

            return (
              <button
                key={rig.id}
                disabled={isUnavailable}
                onClick={() => !isUnavailable && dispatch({ type: 'SELECT_RIG', rig })}
                className={`group relative text-left rounded-xl border p-4 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C12026]/60 ${
                  isUnavailable
                    ? 'border-white/5 cursor-not-allowed opacity-40'
                    : isSelected
                    ? 'border-[#C12026] bg-[#C12026]/8 ring-1 ring-[#C12026]/40'
                    : 'border-white/10 hover:border-white/25 bg-[#111111] hover:bg-[#141414]'
                }`}
              >
                {/* Selection indicator */}
                {isSelected && (
                  <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[#C12026]" />
                )}

                {/* Rig name + status */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-sm font-semibold text-white leading-snug">{rig.name}</span>
                  {isMaintenance && (
                    <Badge className="text-[10px] shrink-0 bg-amber-500/20 text-amber-400 border-0">
                      Maintenance
                    </Badge>
                  )}
                  {isBooked && (
                    <Badge className="text-[10px] shrink-0 bg-white/10 text-white/50 border-0">
                      Booked
                    </Badge>
                  )}
                </div>

                {/* Rig ID number — subtle hardware feel */}
                <div className="text-[10px] font-mono text-white/20 uppercase tracking-widest mb-3">
                  UNIT-{String(rig.id).padStart(2, '0')}
                </div>

                {/* Features */}
                <ul className="space-y-1">
                  {rig.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2 text-xs text-white/50">
                      <span className={`w-1 h-1 rounded-full shrink-0 ${isUnavailable ? 'bg-white/20' : 'bg-[#C12026]/70'}`} />
                      {feat}
                    </li>
                  ))}
                </ul>
              </button>
            )
          })}
        </div>
      </div>

      {/* Proceed */}
      <div className="flex justify-end pt-2">
        <Button
          disabled={!canProceed}
          onClick={() => dispatch({ type: 'NEXT_STEP' })}
          className="h-10 px-8 text-sm font-semibold uppercase tracking-wider bg-[#C12026] hover:bg-[#9a1a1f] text-white border-0 disabled:opacity-30"
        >
          Choose Time Slot
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="ml-1.5">
            <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
      </div>
    </div>
  )
}

// ─── Step 2: Time Slot ────────────────────────────────────────────────────────

function Step2({
  state,
  dispatch,
}: {
  state: BookingState
  dispatch: React.Dispatch<BookingAction>
}) {
  const slots =
    state.selectedDate && state.selectedRig
      ? generateSlotsForDayAndRig(state.selectedDate, state.selectedRig)
      : []

  const durations: Array<{ value: 1 | 2 | 3; label: string }> = [
    { value: 1, label: '1 Hour' },
    { value: 2, label: '2 Hours' },
    { value: 3, label: '3 Hours' },
  ]

  const price = state.duration * RATE_PER_HOUR

  return (
    <div className="space-y-8">
      {/* Selected context */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
          <span className="text-xs text-white/40 uppercase tracking-wider">Rig</span>
          <span className="text-sm font-semibold text-white">{state.selectedRig?.name}</span>
        </div>
        <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
          <span className="text-xs text-white/40 uppercase tracking-wider">Date</span>
          <span className="text-sm font-semibold text-white">
            {state.selectedDate ? formatDate(state.selectedDate) : '—'}
          </span>
        </div>
      </div>

      {/* Duration selector */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
          Session Duration
        </h2>
        <div className="flex gap-2">
          {durations.map((d) => (
            <button
              key={d.value}
              onClick={() => dispatch({ type: 'SET_DURATION', duration: d.value })}
              className={`flex-1 sm:flex-none sm:w-32 py-3 px-4 rounded-lg border text-sm font-semibold transition-all duration-150 ${
                state.duration === d.value
                  ? 'border-[#C12026] bg-[#C12026]/10 text-white'
                  : 'border-white/10 text-white/60 hover:border-white/25 hover:text-white'
              }`}
            >
              {d.label}
              <div className={`text-xs font-normal mt-0.5 ${state.duration === d.value ? 'text-[#C12026]' : 'text-white/30'}`}>
                ${d.value * RATE_PER_HOUR}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Time slots */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
          Available Start Times
        </h2>
        {slots.length === 0 ? (
          <p className="text-sm text-white/40 py-4">No slots available for this configuration.</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
            {slots.map((slot) => {
              const blockAvailable = isBlockAvailable(slots, slot, state.duration)
              const isSelected = state.selectedSlot?.id === slot.id

              return (
                <button
                  key={slot.id}
                  disabled={!blockAvailable}
                  onClick={() => blockAvailable && dispatch({ type: 'SELECT_SLOT', slot })}
                  className={`py-3 px-2 rounded-lg border text-xs font-semibold text-center transition-all duration-150 ${
                    !blockAvailable
                      ? 'border-white/5 text-white/20 bg-white/2 cursor-not-allowed line-through'
                      : isSelected
                      ? 'border-[#C12026] bg-[#C12026]/15 text-white ring-1 ring-[#C12026]/40'
                      : 'border-emerald-900/60 bg-emerald-950/40 text-emerald-400 hover:border-emerald-700 hover:bg-emerald-950/60'
                  }`}
                >
                  {slot.time}
                </button>
              )
            })}
          </div>
        )}
        <p className="text-xs text-white/30 mt-3">
          Green slots = available block start. Gray = taken or insufficient time remaining.
        </p>
      </div>

      {/* Price preview */}
      {state.selectedSlot && (
        <div className="bg-[#111111] border border-white/10 rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Session Total</div>
            <div className="text-2xl font-bold text-white">${price}</div>
            <div className="text-xs text-white/30 mt-0.5">
              {state.duration}h × ${RATE_PER_HOUR}/hr
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Start</div>
            <div className="text-base font-semibold text-white">{state.selectedSlot.time}</div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="ghost"
          onClick={() => dispatch({ type: 'PREV_STEP' })}
          className="h-10 px-5 text-sm font-medium text-white/60 hover:text-white hover:bg-white/5"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="mr-1.5">
            <path d="M13 7H1M6 2L1 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </Button>
        <Button
          disabled={!state.selectedSlot}
          onClick={() => dispatch({ type: 'NEXT_STEP' })}
          className="h-10 px-8 text-sm font-semibold uppercase tracking-wider bg-[#C12026] hover:bg-[#9a1a1f] text-white border-0 disabled:opacity-30"
        >
          Review Booking
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="ml-1.5">
            <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
      </div>
    </div>
  )
}

// ─── Step 3: Confirm & Pay ────────────────────────────────────────────────────

interface ContactForm {
  name: string
  email: string
  phone: string
}

function Step3({
  state,
  dispatch,
  onSuccess,
}: {
  state: BookingState
  dispatch: React.Dispatch<BookingAction>
  onSuccess: () => void
}) {
  const [form, setForm] = useState<ContactForm>({ name: '', email: '', phone: '' })
  const [errors, setErrors] = useState<Partial<ContactForm>>({})
  const [submitting, setSubmitting] = useState(false)

  const price = state.duration * RATE_PER_HOUR

  const validate = (): boolean => {
    const next: Partial<ContactForm> = {}
    if (!form.name.trim()) next.name = 'Name is required'
    if (!form.email.trim()) {
      next.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Enter a valid email'
    }
    if (!form.phone.trim()) {
      next.phone = 'Phone is required'
    } else if (!/^\+?[\d\s\-().]{7,}$/.test(form.phone)) {
      next.phone = 'Enter a valid phone number'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    // Simulate async submit
    setTimeout(() => {
      setSubmitting(false)
      onSuccess()
    }, 800)
  }

  const fieldClass = (hasError: boolean) =>
    `w-full h-11 bg-[#111111] border rounded-lg px-4 text-sm text-white placeholder:text-white/25 outline-none transition-colors focus:border-[#C12026] ${
      hasError ? 'border-red-500/60' : 'border-white/10 hover:border-white/20'
    }`

  return (
    <div className="space-y-8">
      {/* Booking summary */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
          Booking Summary
        </h2>
        <div className="bg-[#111111] border border-white/10 rounded-xl overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-white/5">
            {[
              {
                label: 'Date',
                value: state.selectedDate ? formatDate(state.selectedDate) : '—',
              },
              {
                label: 'Rig',
                value: state.selectedRig?.name ?? '—',
              },
              {
                label: 'Start Time',
                value: state.selectedSlot?.time ?? '—',
              },
              {
                label: 'Duration',
                value: `${state.duration} hr${state.duration > 1 ? 's' : ''}`,
              },
            ].map((item) => (
              <div key={item.label} className="px-4 py-4">
                <div className="text-[10px] font-medium uppercase tracking-widest text-white/30 mb-1">
                  {item.label}
                </div>
                <div className="text-sm font-semibold text-white">{item.value}</div>
              </div>
            ))}
          </div>
          <div className="border-t border-white/5 px-4 py-4 flex items-center justify-between">
            <span className="text-xs text-white/40 uppercase tracking-wider">Total Due</span>
            <span className="text-2xl font-bold text-white">${price}</span>
          </div>
        </div>
      </div>

      {/* Contact form */}
      <form onSubmit={handleSubmit} noValidate>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
          Your Information
        </h2>
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-white/50 mb-1.5 uppercase tracking-wider">
              Full Name
            </label>
            <input
              type="text"
              autoComplete="name"
              placeholder="Alex Morrison"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className={fieldClass(!!errors.name)}
            />
            {errors.name && (
              <p className="text-xs text-red-400 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-white/50 mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              autoComplete="email"
              placeholder="alex@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className={fieldClass(!!errors.email)}
            />
            {errors.email && (
              <p className="text-xs text-red-400 mt-1">{errors.email}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-medium text-white/50 mb-1.5 uppercase tracking-wider">
              Phone Number
            </label>
            <input
              type="tel"
              autoComplete="tel"
              placeholder="(405) 555-0100"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className={fieldClass(!!errors.phone)}
            />
            {errors.phone && (
              <p className="text-xs text-red-400 mt-1">{errors.phone}</p>
            )}
          </div>
        </div>

        {/* Payment note */}
        <div className="mt-5 flex items-center gap-3 bg-white/3 border border-white/8 rounded-lg px-4 py-3">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0 text-white/30">
            <rect x="1" y="4" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.25" />
            <path d="M1 7h14" stroke="currentColor" strokeWidth="1.25" />
          </svg>
          <span className="text-xs text-white/35">
            Payment powered by Stripe — coming soon. No charge will be made today.
          </span>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <Button
            type="button"
            variant="ghost"
            onClick={() => dispatch({ type: 'PREV_STEP' })}
            className="h-10 px-5 text-sm font-medium text-white/60 hover:text-white hover:bg-white/5"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="mr-1.5">
              <path d="M13 7H1M6 2L1 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="h-11 px-10 text-sm font-bold uppercase tracking-widest bg-[#C12026] hover:bg-[#9a1a1f] text-white border-0 disabled:opacity-60 transition-all"
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
                Processing...
              </span>
            ) : (
              'Complete Booking'
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

// ─── Success State ────────────────────────────────────────────────────────────

function BookingSuccess({
  state,
  onReset,
}: {
  state: BookingState
  onReset: () => void
}) {
  const price = state.duration * RATE_PER_HOUR

  return (
    <div className="text-center py-12 max-w-lg mx-auto">
      {/* Check icon */}
      <div className="w-16 h-16 rounded-full bg-[#C12026]/15 border border-[#C12026]/30 flex items-center justify-center mx-auto mb-6">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
          <path d="M5 14l7 7 11-11" stroke="#C12026" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h2 className="text-2xl font-bold text-white mb-2">Booking Confirmed</h2>
      <p className="text-white/50 text-sm mb-8 leading-relaxed">
        Your session is reserved. A confirmation will be sent to your email.
      </p>

      {/* Summary card */}
      <div className="bg-[#111111] border border-white/10 rounded-xl px-6 py-5 text-left mb-8">
        <div className="space-y-3">
          {[
            { label: 'Rig', value: state.selectedRig?.name ?? '—' },
            {
              label: 'Date',
              value: state.selectedDate ? formatDate(state.selectedDate) : '—',
            },
            { label: 'Start Time', value: state.selectedSlot?.time ?? '—' },
            {
              label: 'Duration',
              value: `${state.duration} hr${state.duration > 1 ? 's' : ''}`,
            },
            { label: 'Total', value: `$${price}` },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <span className="text-xs text-white/40 uppercase tracking-wider">{item.label}</span>
              <span className="text-sm font-semibold text-white">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <Button
        onClick={onReset}
        className="h-10 px-8 text-sm font-semibold uppercase tracking-wider bg-[#C12026] hover:bg-[#9a1a1f] text-white border-0"
      >
        Book Another Session
      </Button>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BookPage() {
  const [state, dispatch] = useReducer(bookingReducer, initialState)
  const [success, setSuccess] = useState(false)
  const weekDays = getCurrentWeekDays()

  const handleSuccess = useCallback(() => {
    setSuccess(true)
  }, [])

  const handleReset = useCallback(() => {
    dispatch({ type: 'RESET' })
    setSuccess(false)
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
      <SiteNav />

      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-6 lg:px-8">
          {/* Page header */}
          <div className="mb-10">
            <div className="track-line w-12 mb-5" />
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Book a Rig
            </h1>
            <p className="text-white/50 mt-2 text-base">
              Reserve one of our eight professional-grade motion simulators.
            </p>
          </div>

          {/* Content */}
          {success ? (
            <BookingSuccess state={state} onReset={handleReset} />
          ) : (
            <>
              <StepIndicator currentStep={state.step} />

              <div className="bg-[#0f0f0f] border border-white/8 rounded-2xl p-6 sm:p-8">
                {state.step === 1 && (
                  <Step1
                    state={state}
                    dispatch={dispatch}
                    weekDays={weekDays}
                  />
                )}
                {state.step === 2 && (
                  <Step2 state={state} dispatch={dispatch} />
                )}
                {state.step === 3 && (
                  <Step3
                    state={state}
                    dispatch={dispatch}
                    onSuccess={handleSuccess}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
