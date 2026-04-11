import Link from 'next/link'
import { SiteNav } from '@/components/site-nav'
import { SiteFooter } from '@/components/site-footer'

export const metadata = {
  title: 'Privacy Policy — Apex Sim Lounge',
}

export default function PrivacyPage() {
  return (
    <>
      <SiteNav />
      <main className="min-h-screen bg-[#0a0a0a] pt-24 pb-20 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C12026] mb-4">
              Legal
            </p>
            <h1 className="text-4xl font-bold text-white tracking-tight mb-3">Privacy Policy</h1>
            <p className="text-white/40 text-sm">Last updated: April 2026</p>
          </div>

          <div className="prose prose-invert max-w-none space-y-8 text-white/70 text-sm leading-relaxed">
            <section>
              <h2 className="text-white font-semibold text-base mb-3">1. Information We Collect</h2>
              <p>
                When you create an account or book a session at Apex Sim Lounge, we collect information you provide directly — including your name, email address, phone number, and payment information. We also collect usage data such as session history, lap times, and booking preferences.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">2. How We Use Your Information</h2>
              <p>We use collected information to:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-white/60">
                <li>Process bookings and manage your account</li>
                <li>Send booking confirmations and reminders</li>
                <li>Maintain your session telemetry and lap time records</li>
                <li>Notify you of events, leagues, and promotions</li>
                <li>Improve our services and facility operations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">3. Payment Information</h2>
              <p>
                All payment transactions are processed through Stripe. Apex Sim Lounge does not store full credit card numbers on our servers. Stripe's privacy policy applies to payment data. You can review it at stripe.com/privacy.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">4. Data Sharing</h2>
              <p>
                We do not sell your personal information. We may share information with third-party service providers who help us operate our platform (hosting, payment processing, email delivery), under strict confidentiality agreements. We will disclose information if required by law.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">5. Leaderboards & Member Feed</h2>
              <p>
                If you participate in the member feed or leaderboards, your username, lap times, and session results may be visible to other members. You can control your display name and privacy settings in your profile.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">6. Data Retention</h2>
              <p>
                We retain your account data for as long as your account is active. You may request deletion of your account and associated data by contacting us at the address below. Telemetry and session data may be retained in anonymized form for performance analytics.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">7. Your Rights</h2>
              <p>
                You have the right to access, correct, or delete your personal data. To exercise these rights, contact us at <span className="text-[#C12026]">hello@apexsimlounge.com</span>. We will respond within 30 days.
              </p>
            </section>

            <section>
              <h2 className="text-white font-semibold text-base mb-3">8. Contact</h2>
              <p>
                Questions about this policy? Reach us at:<br />
                <span className="text-white/50">Apex Sim Lounge · Edmond / North OKC, Oklahoma</span><br />
                <span className="text-[#C12026]">hello@apexsimlounge.com</span>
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
