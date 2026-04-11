import Link from "next/link"
import Image from "next/image"
import { SiteNav } from "@/components/site-nav"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// ─── Data ──────────────────────────────────────────────────────────────────

const whyApex = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M14 2L4 7v7c0 6.075 4.25 11.745 10 13.065C19.75 25.745 24 20.075 24 14V7L14 2z" stroke="#C1272D" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M10 14l3 3 6-6" stroke="#C1272D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Professional Hardware",
    body: "Each rig is a $45,000+ motion platform — the same technology used by factory racing programs. Direct-drive wheels, load-cell pedals, 3-DOF motion, triple or single ultra-wide displays.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="10" r="4" stroke="#C1272D" strokeWidth="1.5"/>
        <path d="M6 24c0-4.418 3.582-8 8-8s8 3.582 8 8" stroke="#C1272D" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M20 6l4 2M24 10l-4 2" stroke="#C1272D" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: "Driver Development",
    body: "Every session is data. Onboard telemetry, lap analysis, and optional 1-on-1 coaching sessions with our instructors help you close the gap — whether you're a club racer or a karting parent.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M4 20c0-3.314 4.477-6 10-6s10 2.686 10 6" stroke="#C1272D" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="14" cy="10" r="4" stroke="#C1272D" strokeWidth="1.5"/>
        <circle cx="6" cy="12" r="2.5" stroke="#C1272D" strokeWidth="1.3"/>
        <circle cx="22" cy="12" r="2.5" stroke="#C1272D" strokeWidth="1.3"/>
      </svg>
    ),
    title: "Real Community",
    body: "Apex is a membership-driven lounge. Members-only events, league racing nights, manufacturer demo days, and a community of Oklahoma's most serious motorsport enthusiasts.",
  },
]

const membershipTiers = [
  {
    name: "Walk-In Session",
    price: "$55",
    unit: "/ hr",
    badge: null,
    description: "No commitment. Book a single session and experience the rigs firsthand.",
    features: [
      "1-hour simulator session",
      "Platform orientation included",
      "Any available rig",
      "Standard software library",
    ],
    cta: "Book Now",
    ctaHref: "/book",
    highlight: false,
  },
  {
    name: "Standard Member",
    price: "$150",
    unit: "/ mo",
    badge: "Most Popular",
    description: "The core membership. Priority booking, discounted hours, and member events.",
    features: [
      "4 included hours per month",
      "Priority booking window",
      "Members-only events",
      "Telemetry data storage",
      "10% off additional hours",
    ],
    cta: "Join Standard",
    ctaHref: "/membership",
    highlight: true,
  },
  {
    name: "Pro Member",
    price: "$200",
    unit: "/ mo",
    badge: null,
    description: "Maximum seat time, coaching access, and the full Apex experience.",
    features: [
      "8 included hours per month",
      "Earliest booking access",
      "Monthly coaching session",
      "Advanced telemetry suite",
      "Guest passes (2/mo)",
      "Dedicated rig preference",
    ],
    cta: "Go Pro",
    ctaHref: "/membership",
    highlight: false,
  },
]

const stats = [
  { value: "8", label: "Motion Simulators" },
  { value: "10", label: "Hours / Day" },
  { value: "65%", label: "Avg Utilization" },
  { value: "100", label: "Member Target" },
]

const rigs = [
  { label: "Rig 01", spec: "3-DOF Motion Platform" },
  { label: "Rig 02", spec: "Direct-Drive — 20 Nm" },
  { label: "Rig 03", spec: "Load-Cell Pedal Set" },
  { label: "Rig 04", spec: "Triple 27\" Display" },
  { label: "Rig 05", spec: "GT / Open-Wheel Config" },
  { label: "Rig 06", spec: "Rally / Endurance Spec" },
  { label: "Rig 07", spec: "Coaching Rig — Mirrored" },
  { label: "Rig 08", spec: "VIP / Event Rig" },
]

// ─── Page ──────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <>
      <SiteNav />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center apex-gradient overflow-hidden">
        {/* Checkered corner accents */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "repeating-conic-gradient(#fff 0% 25%, transparent 0% 50%)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Red vertical line accents */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#C1272D]/40 to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#C1272D]/40 to-transparent" />

        {/* Bottom track line */}
        <div className="track-line absolute bottom-0 left-0 right-0 opacity-60" />

        <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl mx-auto">
          <Image
            src="/logo-04.png"
            alt="Apex Sim Lounge"
            width={220}
            height={56}
            className="h-14 w-auto object-contain mb-10"
            priority
          />

          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#C1272D] mb-6">
            Edmond / North OKC
          </p>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-none mb-6">
            This is not a<br />
            <span className="text-[#C1272D]">gaming lounge.</span>
          </h1>

          <p className="text-lg sm:text-xl text-white/60 max-w-2xl leading-relaxed mb-10">
            Eight professional-grade motion simulators. The hardware, the data, the coaching. A serious space for drivers who take performance personally.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link href="/book">
              <Button className="h-12 px-8 text-sm font-semibold uppercase tracking-wider bg-[#C1272D] hover:bg-[#9b1f24] text-white border-0 rounded-md transition-colors apex-glow">
                Book a Session
              </Button>
            </Link>
            <Link href="/membership">
              <Button
                variant="outline"
                className="h-12 px-8 text-sm font-semibold uppercase tracking-wider rounded-md border-white/20 text-white hover:bg-white/5 hover:border-white/40 bg-transparent transition-colors"
              >
                View Membership
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-8 mt-14 pt-10 border-t border-white/10">
            {["$45K Motion Rigs", "8 Platforms", "Opening 2025"].map((item) => (
              <div key={item} className="text-xs font-medium text-white/40 uppercase tracking-wider">
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <span className="text-xs uppercase tracking-widest text-white/50">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-white/40 to-transparent" />
        </div>
      </section>

      {/* ── Why Apex ──────────────────────────────────────────────────────── */}
      <section className="bg-[#111111] py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-14 flex flex-col items-start gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C1272D]">
              Why Apex
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Built for drivers who measure<br className="hidden sm:block" /> everything.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {whyApex.map((item) => (
              <Card
                key={item.title}
                className="bg-[#161616] border-0 ring-1 ring-white/5 hover:ring-[#C1272D]/30 transition-all hover:apex-glow-sm p-2"
              >
                <CardHeader>
                  <div className="mb-4">{item.icon}</div>
                  <CardTitle className="text-base font-semibold text-white">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/55 leading-relaxed">{item.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Numbers ───────────────────────────────────────────────────────── */}
      <section className="bg-[#0a0a0a] border-y border-white/5 py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 md:divide-x md:divide-white/5">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center text-center gap-2 md:px-8"
              >
                <span className="text-4xl sm:text-5xl font-bold text-[#C1272D] tracking-tight tabular-nums">
                  {stat.value}
                </span>
                <span className="text-xs font-medium uppercase tracking-widest text-white/40">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Rigs ──────────────────────────────────────────────────────────── */}
      <section className="bg-[#0d0d0d] py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-14 flex flex-col items-start gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C1272D]">
              The Hardware
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Eight rigs. Zero compromise.
            </h2>
            <p className="text-white/50 text-base max-w-xl leading-relaxed mt-1">
              Every platform is configured to professional specification — the same motion technology deployed by factory GT and prototype programs worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rigs.map((rig, i) => (
              <div
                key={rig.label}
                className="group relative flex flex-col justify-between bg-[#141414] border border-white/5 hover:border-[#C1272D]/30 rounded-xl p-6 transition-all hover:bg-[#181818]"
              >
                <div className="flex items-center justify-between mb-8">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#C1272D]">
                    {rig.label}
                  </span>
                  <span className="text-xs text-white/20 font-mono tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Visual rig icon */}
                <div className="flex items-center justify-center py-6">
                  <svg
                    width="64"
                    height="48"
                    viewBox="0 0 64 48"
                    fill="none"
                    className="opacity-20 group-hover:opacity-40 transition-opacity"
                    aria-hidden="true"
                  >
                    <rect x="4" y="20" width="56" height="8" rx="2" stroke="white" strokeWidth="1.5"/>
                    <rect x="20" y="8" width="24" height="12" rx="1" stroke="white" strokeWidth="1.5"/>
                    <circle cx="16" cy="36" r="6" stroke="white" strokeWidth="1.5"/>
                    <circle cx="48" cy="36" r="6" stroke="white" strokeWidth="1.5"/>
                    <line x1="32" y1="8" x2="32" y2="4" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                    <circle cx="32" cy="3" r="2" stroke="white" strokeWidth="1.2"/>
                  </svg>
                </div>

                <div>
                  <p className="text-sm font-medium text-white/70 leading-snug">{rig.spec}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-white/40 max-w-sm">
              Motion platforms are updated on a rolling basis. All rigs run the latest iRacing, Assetto Corsa Competizione, and rFactor 2 builds.
            </p>
            <Link href="/book">
              <Button className="h-10 px-6 text-xs font-semibold uppercase tracking-wider bg-[#C1272D] hover:bg-[#9b1f24] text-white border-0 rounded-md transition-colors whitespace-nowrap">
                Reserve a Rig
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Membership Tiers ──────────────────────────────────────────────── */}
      <section className="bg-[#111111] py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-14 flex flex-col items-start gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C1272D]">
              Membership
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Choose your seat.
            </h2>
            <p className="text-white/50 text-base max-w-xl leading-relaxed mt-1">
              Whether you're exploring or committed to development, there's a tier for your pace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {membershipTiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative flex flex-col rounded-xl border transition-all ${
                  tier.highlight
                    ? "border-[#C1272D]/50 bg-[#160a0b] apex-glow"
                    : "border-white/8 bg-[#141414]"
                }`}
              >
                {tier.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-[#C1272D] text-white text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full border-0">
                      {tier.badge}
                    </Badge>
                  </div>
                )}

                <div className="p-8 pb-6 border-b border-white/5">
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-white/60 mb-4">
                    {tier.name}
                  </h3>
                  <div className="flex items-end gap-1 mb-3">
                    <span className="text-4xl font-bold text-white tracking-tight">
                      {tier.price}
                    </span>
                    <span className="text-sm text-white/40 mb-1">{tier.unit}</span>
                  </div>
                  <p className="text-sm text-white/50 leading-relaxed">{tier.description}</p>
                </div>

                <div className="p-8 flex flex-col gap-3 flex-1">
                  <ul className="flex flex-col gap-3">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm text-white/65">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          className="shrink-0 mt-0.5"
                          aria-hidden="true"
                        >
                          <circle cx="8" cy="8" r="7" stroke="#C1272D" strokeWidth="1.2"/>
                          <path d="M5 8l2 2 4-4" stroke="#C1272D" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-6">
                    <Link href={tier.ctaHref}>
                      <Button
                        className={`w-full h-10 text-xs font-semibold uppercase tracking-wider rounded-md border-0 transition-colors ${
                          tier.highlight
                            ? "bg-[#C1272D] hover:bg-[#9b1f24] text-white"
                            : "bg-white/8 hover:bg-white/12 text-white"
                        }`}
                      >
                        {tier.cta}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-white/30">
            All memberships are month-to-month. No long-term contracts.{" "}
            <Link href="/membership" className="text-[#C1272D] hover:underline">
              Compare full features →
            </Link>
          </p>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-28 px-6">
        {/* Background */}
        <div className="absolute inset-0 apex-red-gradient opacity-90" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "repeating-conic-gradient(#fff 0% 25%, transparent 0% 50%)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-white/70">
            Edmond / North OKC — Opening 2025
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Ready to drive?
          </h2>
          <p className="text-base text-white/70 max-w-md leading-relaxed">
            Secure your first session or lock in founding membership pricing before we open.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <Link href="/book">
              <Button className="h-12 px-8 text-sm font-semibold uppercase tracking-wider bg-white text-[#C1272D] hover:bg-white/90 border-0 rounded-md transition-colors">
                Book a Session
              </Button>
            </Link>
            <Link href="/membership">
              <Button
                variant="outline"
                className="h-12 px-8 text-sm font-semibold uppercase tracking-wider rounded-md border-white/40 text-white hover:bg-white/10 bg-transparent transition-colors"
              >
                View Membership
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  )
}
