'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
        <rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" />
        <rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" />
        <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: 'Schedule',
    href: '/admin/schedule',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="3" width="14" height="11" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M5 1v4M11 1v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M1 7h14" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    label: 'Members',
    href: '/admin/members',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="6" cy="5" r="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M1 14c0-3.314 2.239-5 5-5s5 1.686 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d="M11 7a2 2 0 1 0 0-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d="M13 14c0-2.21-1-3.8-3-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  {
    label: 'Revenue',
    href: '/admin/revenue',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 12l3-4 3 2 3-5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M1 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M8 1v2M8 13v2M1 8h2M13 8h2M2.93 2.93l1.41 1.41M11.66 11.66l1.41 1.41M2.93 13.07l1.41-1.41M11.66 4.34l1.41-1.41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#0a0a0a' }}>
      {/* Sidebar */}
      <aside
        className="flex flex-col w-56 shrink-0 border-r border-white/5"
        style={{ backgroundColor: '#0d0d0d' }}
      >
        {/* Logo / Brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
          <div
            className="flex items-center justify-center w-7 h-7 shrink-0"
            style={{ backgroundColor: '#C1272D' }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 1L13 13H1L7 1Z" fill="white" />
            </svg>
          </div>
          <div>
            <div className="text-[10px] font-semibold tracking-widest text-white/40 uppercase leading-none mb-0.5">
              Apex Sim
            </div>
            <div
              className="text-[11px] font-bold tracking-widest uppercase leading-none"
              style={{ color: '#C1272D' }}
            >
              ADMIN
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-0.5 px-2 py-3 flex-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors rounded',
                  isActive
                    ? 'text-white'
                    : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                )}
                style={
                  isActive
                    ? { backgroundColor: '#C1272D1A', color: '#ffffff' }
                    : undefined
                }
              >
                <span
                  className={cn(
                    'shrink-0',
                    isActive ? '' : 'opacity-60'
                  )}
                  style={isActive ? { color: '#C1272D' } : undefined}
                >
                  {item.icon}
                </span>
                {item.label}
                {isActive && (
                  <span
                    className="ml-auto w-1 h-4 rounded-full"
                    style={{ backgroundColor: '#C1272D' }}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-white/5">
          <div className="text-[10px] text-white/20 leading-relaxed">
            Apex Sim Lounge<br />
            Internal Operations
          </div>
        </div>
      </aside>

      {/* Content */}
      <main
        className="flex-1 overflow-auto"
        style={{ backgroundColor: '#111111' }}
      >
        {children}
      </main>
    </div>
  )
}
