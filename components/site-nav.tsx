"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"

const navLinks = [
  { label: "Book", href: "/book" },
  { label: "Membership", href: "/membership" },
  { label: "Members", href: "/members" },
  { label: "Admin", href: "/admin" },
]

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    handler()
    window.addEventListener("scroll", handler, { passive: true })
    return () => window.removeEventListener("scroll", handler)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-black/90 backdrop-blur-md border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Image
              src="/logo-04.png"
              alt="Apex Sim Lounge"
              width={140}
              height={36}
              className="h-8 w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-white/70 hover:text-white transition-colors tracking-wide uppercase"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <div className="flex items-center gap-4">
            <Link href="/book">
              <Button
                className="hidden sm:inline-flex h-9 px-5 text-sm font-semibold uppercase tracking-wider bg-[#C1272D] hover:bg-[#9b1f24] text-white border-0 rounded-md transition-colors"
              >
                Book a Rig
              </Button>
            </Link>

            {/* Mobile menu toggle — minimal, no drawer needed for this nav */}
            <button
              className="md:hidden flex flex-col gap-1.5 p-2"
              aria-label="Open menu"
              onClick={() => {
                const menu = document.getElementById("mobile-menu")
                if (menu) menu.classList.toggle("hidden")
              }}
            >
              <span className="block w-5 h-px bg-white" />
              <span className="block w-5 h-px bg-white" />
              <span className="block w-3 h-px bg-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <div
        id="mobile-menu"
        className="hidden md:hidden bg-black/95 backdrop-blur-md border-t border-white/10"
      >
        <nav className="flex flex-col px-6 py-4 gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-white/70 hover:text-white py-3 border-b border-white/5 last:border-0 tracking-wide uppercase transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link href="/book" className="mt-3">
            <Button className="w-full h-10 text-sm font-semibold uppercase tracking-wider bg-[#C1272D] hover:bg-[#9b1f24] text-white border-0 rounded-md">
              Book a Rig
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  )
}
