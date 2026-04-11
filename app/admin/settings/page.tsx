'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Save, AlertTriangle } from 'lucide-react'

const HOURS_OPTIONS = Array.from({ length: 24 }, (_, i) => {
  const label = i === 0 ? '12:00 AM' : i < 12 ? `${i}:00 AM` : i === 12 ? '12:00 PM' : `${i - 12}:00 PM`
  return { value: i, label }
})

export default function SettingsPage() {
  const [saved, setSaved] = useState(false)
  const [openHour, setOpenHour] = useState(10)
  const [closeHour, setCloseHour] = useState(20)
  const [sessionRate, setSessionRate] = useState('55')
  const [memberRate, setSessionMemberRate] = useState('45')
  const [venueName, setVenueName] = useState('Apex Sim Lounge')
  const [venueEmail, setVenueEmail] = useState('hello@apexsimlounge.com')
  const [venuePhone, setVenuePhone] = useState('')
  const [rigCount, setRigCount] = useState(8)
  const [bookingWindow, setBookingWindow] = useState(14)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Settings</h1>
          <p className="text-sm text-white/40 mt-0.5">Venue configuration and operational defaults</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold transition-colors"
          style={{
            backgroundColor: saved ? '#166534' : '#C12026',
            color: 'white',
          }}
        >
          <Save className="w-4 h-4" />
          {saved ? 'Saved' : 'Save Changes'}
        </button>
      </div>

      {/* Venue Info */}
      <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-white">Venue Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
                Venue Name
              </label>
              <input
                type="text"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#C12026]/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
                Contact Email
              </label>
              <input
                type="email"
                value={venueEmail}
                onChange={(e) => setVenueEmail(e.target.value)}
                className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#C12026]/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={venuePhone}
                onChange={(e) => setVenuePhone(e.target.value)}
                placeholder="(405) 000-0000"
                className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#C12026]/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
                Number of Rigs
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={rigCount}
                onChange={(e) => setRigCount(Number(e.target.value))}
                className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C12026]/50 transition-colors"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Operating Hours */}
      <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-white">Operating Hours</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
                Opening Time
              </label>
              <select
                value={openHour}
                onChange={(e) => setOpenHour(Number(e.target.value))}
                className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C12026]/50 transition-colors"
              >
                {HOURS_OPTIONS.map((h) => (
                  <option key={h.value} value={h.value}>{h.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
                Closing Time
              </label>
              <select
                value={closeHour}
                onChange={(e) => setCloseHour(Number(e.target.value))}
                className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C12026]/50 transition-colors"
              >
                {HOURS_OPTIONS.map((h) => (
                  <option key={h.value} value={h.value}>{h.label}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-white/30">
            Current: {HOURS_OPTIONS[openHour]?.label} – {HOURS_OPTIONS[closeHour]?.label} · {closeHour - openHour} hours/day
          </p>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-white">Session Pricing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
                Walk-In Rate ($/hr)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">$</span>
                <input
                  type="number"
                  min={0}
                  value={sessionRate}
                  onChange={(e) => setSessionRate(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 pl-6 text-sm text-white focus:outline-none focus:border-[#C12026]/50 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
                Member Rate ($/hr)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">$</span>
                <input
                  type="number"
                  min={0}
                  value={memberRate}
                  onChange={(e) => setSessionMemberRate(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 pl-6 text-sm text-white focus:outline-none focus:border-[#C12026]/50 transition-colors"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Booking Settings */}
      <Card className="bg-[#0d0d0d] border-white/5 rounded-lg ring-0">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-white">Booking Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs">
            <label className="text-xs text-white/40 uppercase tracking-wider block mb-1.5">
              Advance Booking Window (days)
            </label>
            <input
              type="number"
              min={1}
              max={90}
              value={bookingWindow}
              onChange={(e) => setBookingWindow(Number(e.target.value))}
              className="w-full bg-[#111] border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C12026]/50 transition-colors"
            />
            <p className="text-xs text-white/30 mt-1.5">
              Members can book up to {bookingWindow} days in advance
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="bg-[#0d0d0d] border-red-950/60 rounded-lg ring-0">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C12026]" />
            <CardTitle className="text-sm font-semibold text-[#C12026]">Danger Zone</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between py-3 border-b border-white/5">
            <div>
              <p className="text-sm font-medium text-white">Clear All Bookings</p>
              <p className="text-xs text-white/30 mt-0.5">Remove all scheduled sessions. This cannot be undone.</p>
            </div>
            <button className="px-3 py-1.5 border border-red-900/60 text-[#C12026] text-xs font-semibold rounded hover:bg-red-950/30 transition-colors">
              Clear
            </button>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-white">Reset Member Data</p>
              <p className="text-xs text-white/30 mt-0.5">Remove all members and accounts. Irreversible.</p>
            </div>
            <button className="px-3 py-1.5 border border-red-900/60 text-[#C12026] text-xs font-semibold rounded hover:bg-red-950/30 transition-colors">
              Reset
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
