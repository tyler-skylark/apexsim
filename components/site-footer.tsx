import Link from "next/link"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"

const footerLinks = [
  { label: "Book a Session", href: "/book" },
  { label: "Membership", href: "/membership" },
  { label: "Members Portal", href: "/members" },
]

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
]

export function SiteFooter() {
  return (
    <footer className="bg-[#0a0a0a] border-t border-white/5">
      {/* Track line accent */}
      <div className="track-line w-full" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {/* Brand Column */}
          <div className="flex flex-col gap-5">
            <Link href="/">
              <Image
                src="/logo-04.png"
                alt="Apex Sim Lounge"
                width={160}
                height={42}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-white/50 leading-relaxed max-w-xs">
              Professional-grade motorsport simulation. Eight motion rigs. Serious drivers only.
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-block w-2 h-2 rounded-full bg-[#C1272D] animate-pulse" />
              <span className="text-xs text-white/40 uppercase tracking-widest">Opening Soon</span>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30">
              Navigate
            </h3>
            <nav className="flex flex-col gap-3">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-white/60 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Location Column */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30">
              Location
            </h3>
            <div className="flex flex-col gap-2">
              <p className="text-sm text-white/60 leading-relaxed">
                Edmond / North OKC
                <br />
                Oklahoma City, OK
              </p>
              <p className="text-sm text-white/40 mt-1">Opening Soon — 2025</p>
            </div>
            <div className="mt-2">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#C1272D] hover:text-[#e03038] transition-colors"
              >
                Reserve your spot
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M1 7h12M8 2l5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        <Separator className="my-10 bg-white/5" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} Apex Sim Lounge. All rights reserved.
          </p>
          <nav className="flex items-center gap-6">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs text-white/30 hover:text-white/60 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
