import Link from 'next/link'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'

export const metadata = {
  title: 'Terms of Service — Apex Sim Lounge',
}

export default function TermsPage() {
  return (
    <>
      <SiteNav />
      <main className="min-h-screen bg-[#0a0a0a] pt-24 pb-20 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C12026] mb-4">
              Legal
            </p>
            <h1 className="text-4xl font-bold text-white tracking-tight mb-3">Terms of Service</h1>
            <p className="text-white/40 text-sm">Last updated: April 2026</p>
          </div>

          <div className="space-y-8 text-white/70 text-sm leading-relaxed">
            <section>
              <h2 className="text-white font-semibold text-base mb-3">1. Acceptance of Terms</h2>
              <p>
                By booking a session or creating an account at Apex Sim Lounge ("Apex," "we," "us"), you agree to these Terms of Service. If you do not agree, do not use our facility or platform.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">2. Booking and Cancellations</h2>
              <p>
                Sessions may be booked online or in person. Cancellations made more than 24 hours in advance receive a full credit. Cancellations within 24 hours forfeit the session fee. No-shows are non-refundable. We reserve the right to cancel or reschedule sessions due to equipment maintenance or facility issues, with a full credit or refund provided.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">3. Memberships</h2>
              <p>
                Memberships are billed monthly and renew automatically. You may cancel at any time before the next billing cycle. Included hours do not roll over month to month. Membership benefits apply only to the registered member and are non-transferable.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">4. Facility Rules and Conduct</h2>
              <p>All guests and members agree to:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-white/60">
                <li>Treat equipment with care — damage caused by misuse may be charged to the member</li>
                <li>Follow all staff instructions regarding equipment use and safety</li>
                <li>Maintain respectful conduct toward other members and staff</li>
                <li>Not bring food or beverages near the simulators</li>
                <li>Report equipment issues immediately rather than continuing to use damaged hardware</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">5. Liability Waiver</h2>
              <p>
                Simulator use involves physical sensation including motion, vibration, and visual stimuli that may cause disorientation or discomfort in some individuals. By using our simulators, you acknowledge and accept this risk. Apex Sim Lounge is not liable for injury, illness, or discomfort arising from normal simulator use. Guests with medical conditions sensitive to motion or visual stimulation should consult a physician before booking.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">6. Intellectual Property</h2>
              <p>
                The Apex Sim Lounge name, logo, and platform are proprietary. Session data, lap times, and telemetry belong to the member and may be exported from your profile. We may use anonymized performance data for facility analytics and marketing.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">7. Member Content</h2>
              <p>
                Posts, lap times, and content shared on the member feed are visible to other members. By posting, you grant Apex Sim Lounge a non-exclusive license to display that content within the platform. We reserve the right to remove content that violates these terms or community standards.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">8. Account Termination</h2>
              <p>
                We reserve the right to suspend or terminate accounts for violation of these terms, disruptive behavior, or non-payment. Members whose accounts are terminated for cause are not entitled to refunds of unused session credits.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">9. Governing Law</h2>
              <p>
                These terms are governed by the laws of the State of Oklahoma. Any disputes shall be resolved in the courts of Oklahoma County, Oklahoma.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">10. Contact</h2>
              <p>
                Questions? Contact us at <span className="text-[#C12026]">hello@apexsimlounge.com</span>
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-white/5">
            <Link href="/" className="text-[#C12026] text-sm font-medium hover:text-[#e03030] transition-colors">
              ← Back to home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
