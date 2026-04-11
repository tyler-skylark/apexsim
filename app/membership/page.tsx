import type { Metadata } from "next"
import Link from "next/link"
import { SiteNav } from "@/components/site-nav"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "Membership | Apex Sim Lounge",
  description:
    "Join Apex Sim Lounge as a founding member. Standard membership from $150/month. Pro from $200/month. Serious motorsport simulation in Edmond / North OKC.",
}

// ─── Data ──────────────────────────────────────────────────────────────────

const tiers = [
  {
    name: "Walk-In Session",
    price: "$55",
    unit: "per hour",
    badge: null,
    description:
      "No commitment required. Book an individual session whenever availability allows.",
    highlight: false,
    cta: "Book Now",
    ctaHref: "/book",
    features: {
      "Session Hours": "Pay per hour",
      "Booking Priority": "Standard (48 hr window)",
      "Telemetry Storage": "Session only",
      "Members Events": "—",
      "Coaching Access": "—",
      "Guest Passes": "—",
      "Rig Preference": "—",
      "Founding Pricing": "—",
    },
  },
  {
    name: "Standard Member",
    price: "$150",
    unit: "per month",
    badge: "Most Popular",
    description:
      "The core Apex membership. Included hours, priority access, and entry to member events.",
    highlight: true,
    cta: "Join Standard",
    ctaHref: "/book?plan=standard",
    features: {
      "Session Hours": "4 hrs included",
      "Booking Priority": "Priority (72 hr window)",
      "Telemetry Storage": "Full history",
      "Members Events": "Included",
      "Coaching Access": "—",
      "Guest Passes": "—",
      "Rig Preference": "—",
      "Founding Pricing": "Locked in",
    },
  },
  {
    name: "Pro Member",
    price: "$200",
    unit: "per month",
    badge: null,
    description:
      "Maximum seat time, personal coaching, and the full Apex platform experience.",
    highlight: false,
    cta: "Go Pro",
    ctaHref: "/book?plan=pro",
    features: {
      "Session Hours": "8 hrs included",
      "Booking Priority": "First access (96 hr window)",
      "Telemetry Storage": "Full history + export",
      "Members Events": "Included",
      "Coaching Access": "1 session/month",
      "Guest Passes": "2 per month",
      "Rig Preference": "Preferred rig lock",
      "Founding Pricing": "Locked in",
    },
  },
]

const featureRows = [
  "Session Hours",
  "Booking Priority",
  "Telemetry Storage",
  "Members Events",
  "Coaching Access",
  "Guest Passes",
  "Rig Preference",
  "Founding Pricing",
]

const benefits = [
  {
    heading: "Founding Member Pricing",
    body: "Members who sign up before opening lock in their monthly rate permanently. As Apex grows and pricing adjusts, founding members keep their original rate.",
  },
  {
    heading: "Telemetry & Lap Data",
    body: "Every session records full telemetry — speed, braking points, throttle traces, sector times. Data is stored and accessible from your member dashboard for review between visits.",
  },
  {
    heading: "Priority Booking",
    body: "Members get extended booking windows before sessions open to walk-ins. Pro Members get first access to reserve peak-hour slots and weekend time.",
  },
  {
    heading: "Member Events & Leagues",
    body: "Regular in-house leagues, manufacturer demo nights, and special events. From casual Friday sessions to structured time-attack championships.",
  },
  {
    heading: "Coaching Sessions",
    body: "Pro members receive a monthly 1-on-1 session with an Apex instructor. Focus areas include braking zones, trail braking technique, and racecraft.",
  },
  {
    heading: "Guest Passes",
    body: "Bring a co-driver. Pro members receive two guest passes monthly — ideal for introducing a family member, client, or fellow competitor to the facility.",
  },
]

const faqs = [
  {
    q: "Do unused hours roll over?",
    a: "Included hours do not roll over month-to-month. However, all memberships allow you to purchase additional hours at a discounted rate within your billing cycle.",
  },
  {
    q: "Can I pause or cancel my membership?",
    a: "Yes. Memberships are month-to-month with no long-term commitment. You can pause for up to 30 days or cancel at any time with no early-termination fee.",
  },
  {
    q: "What software titles are available?",
    a: "All rigs run iRacing, Assetto Corsa Competizione, rFactor 2, and Le Mans Ultimate. The software library expands over time — members vote on additions.",
  },
  {
    q: "Is there an age requirement?",
    a: "Drivers must be 14 or older to use the facility. Minors under 18 require a parent or guardian waiver on file.",
  },
  {
    q: "Are the rigs adjustable for different body types?",
    a: "Every rig has a fully adjustable seat, pedal box, and wheel column position. Setup takes approximately 5 minutes and we assist with all first-time configurations.",
  },
  {
    q: "How do I choose a rig?",
    a: "Walk-in bookings are assigned to available rigs. Standard Members can request a preferred rig type at booking. Pro Members can lock a specific rig for their scheduled sessions.",
  },
  {
    q: "When does Apex open?",
    a: "We are targeting a 2025 opening in the Edmond / North OKC area. Founding memberships are available now — early sign-ups receive permanent pricing and first-access priority.",
  },
  {
    q: "What is the cancellation policy for individual sessions?",
    a: "Sessions can be cancelled or rescheduled up to 24 hours before start time at no charge. Late cancellations within 24 hours forfeit the session credit.",
  },
]

// ─── Page ──────────────────────────────────────────────────────────────────

export default function MembershipPage() {
  return (
    <>
      <SiteNav />

      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-20 px-6 bg-[#0a0a0a] overflow-hidden">
        <div className="track-line absolute bottom-0 left-0 right-0 opacity-50" />
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.4em] text-[#C12026]">
            Membership
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Your seat at Apex.
          </h1>
          <p className="text-base sm:text-lg text-white/50 max-w-xl leading-relaxed">
            Month-to-month memberships with no long-term commitment. Lock in founding rates before we open.
          </p>
        </div>
      </section>

      {/* ── Tier Cards ────────────────────────────────────────────────────── */}
      <section className="bg-[#111111] py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative flex flex-col rounded-xl border transition-all ${
                  tier.highlight
                    ? "border-[#C12026]/50 bg-[#160a0b] apex-glow"
                    : "border-white/8 bg-[#141414]"
                }`}
              >
                {tier.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-[#C12026] text-white text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full border-0">
                      {tier.badge}
                    </Badge>
                  </div>
                )}

                <div className="p-8 pb-6 border-b border-white/5">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-4">
                    {tier.name}
                  </h2>
                  <div className="flex items-end gap-1.5 mb-3">
                    <span className="text-4xl font-bold text-white tracking-tight">
                      {tier.price}
                    </span>
                    <span className="text-sm text-white/40 mb-1">{tier.unit}</span>
                  </div>
                  <p className="text-sm text-white/50 leading-relaxed">{tier.description}</p>
                </div>

                <div className="p-8 flex flex-col gap-3 flex-1">
                  <ul className="flex flex-col gap-3">
                    {Object.entries(tier.features).map(([key, val]) => (
                      <li key={key} className="flex items-start gap-3 text-sm">
                        {val === "—" ? (
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="shrink-0 mt-0.5 opacity-25"
                            aria-hidden="true"
                          >
                            <path d="M4 8h8" stroke="white" strokeWidth="1.3" strokeLinecap="round"/>
                          </svg>
                        ) : (
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="shrink-0 mt-0.5"
                            aria-hidden="true"
                          >
                            <circle cx="8" cy="8" r="7" stroke="#C12026" strokeWidth="1.2"/>
                            <path d="M5 8l2 2 4-4" stroke="#C12026" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                        <span className={val === "—" ? "text-white/25" : "text-white/65"}>
                          <span className="text-white/40 mr-1">{key}:</span>
                          {val === "—" ? "Not included" : val}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-6">
                    <Link href={tier.ctaHref}>
                      <Button
                        className={`w-full h-10 text-xs font-semibold uppercase tracking-wider rounded-md border-0 transition-colors ${
                          tier.highlight
                            ? "bg-[#C12026] hover:bg-[#9a1a1f] text-white"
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
        </div>
      </section>

      {/* ── Full Comparison Table ─────────────────────────────────────────── */}
      <section className="bg-[#0a0a0a] py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12 flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C12026]">
              Compare
            </span>
            <h2 className="text-3xl font-bold text-white tracking-tight">Full feature breakdown.</h2>
          </div>

          <div className="rounded-xl border border-white/8 overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-4 bg-[#111111] border-b border-white/5">
              <div className="p-4 pl-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-white/30">
                  Feature
                </span>
              </div>
              {tiers.map((tier) => (
                <div
                  key={tier.name}
                  className={`p-4 text-center ${tier.highlight ? "bg-[#160a0b]" : ""}`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    {tier.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Table rows */}
            {featureRows.map((row, i) => (
              <div
                key={row}
                className={`grid grid-cols-4 border-b border-white/5 last:border-0 ${
                  i % 2 === 0 ? "bg-[#0d0d0d]" : "bg-[#0a0a0a]"
                }`}
              >
                <div className="p-4 pl-6 flex items-center">
                  <span className="text-sm text-white/50">{row}</span>
                </div>
                {tiers.map((tier) => {
                  const val = tier.features[row as keyof typeof tier.features]
                  return (
                    <div
                      key={tier.name}
                      className={`p-4 flex items-center justify-center ${tier.highlight ? "bg-[#160a0b]/40" : ""}`}
                    >
                      {val === "—" ? (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="opacity-20" aria-hidden="true">
                          <path d="M3 7h8" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
                        </svg>
                      ) : (
                        <span className="text-xs text-center text-white/65 leading-snug">{val}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Benefits ──────────────────────────────────────────────────────── */}
      <section className="bg-[#111111] py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12 flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C12026]">
              What you get
            </span>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Every membership benefit, explained.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {benefits.map((b) => (
              <div
                key={b.heading}
                className="flex flex-col gap-3 p-6 rounded-xl bg-[#141414] border border-white/5 hover:border-white/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-1 h-5 bg-[#C12026] rounded-full shrink-0" />
                  <h3 className="text-sm font-semibold text-white">{b.heading}</h3>
                </div>
                <p className="text-sm text-white/50 leading-relaxed pl-4">{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#0a0a0a] py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-12 flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C12026]">
              FAQ
            </span>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Common questions.
            </h2>
          </div>

          <div className="flex flex-col">
            {faqs.map((faq, i) => (
              <div key={faq.q}>
                <div className="py-6 flex flex-col gap-3">
                  <h3 className="text-sm font-semibold text-white">{faq.q}</h3>
                  <p className="text-sm text-white/50 leading-relaxed">{faq.a}</p>
                </div>
                {i < faqs.length - 1 && <Separator className="bg-white/5" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-24 px-6">
        <div className="absolute inset-0 apex-red-gradient opacity-90" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "repeating-conic-gradient(#fff 0% 25%, transparent 0% 50%)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center gap-6">
          <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Founding membership<br />is open now.
          </h2>
          <p className="text-base text-white/70 max-w-md leading-relaxed">
            Lock in your rate before we open. Founding members receive guaranteed pricing and first access to reserve rigs on launch day.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <Link href="/book?plan=standard">
              <Button className="h-12 px-8 text-sm font-semibold uppercase tracking-wider bg-white text-[#C12026] hover:bg-white/90 border-0 rounded-md transition-colors">
                Join Standard — $150/mo
              </Button>
            </Link>
            <Link href="/book?plan=pro">
              <Button
                variant="outline"
                className="h-12 px-8 text-sm font-semibold uppercase tracking-wider rounded-md border-white/40 text-white hover:bg-white/10 bg-transparent transition-colors"
              >
                Go Pro — $200/mo
              </Button>
            </Link>
          </div>
          <p className="text-xs text-white/50 mt-2">No long-term contract. Cancel anytime.</p>
        </div>
      </section>

      <SiteFooter />
    </>
  )
}
