'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Sprout,
  BookOpen,
  ScanEye,
  MessageCircle,
  Flower2,
} from 'lucide-react';
import { Logo, LogoMark } from '@/components/brand/Logo';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Sanctuary', icon: Home },
  { href: '/garden', label: 'Inventory', icon: Sprout },
  { href: '/journal', label: 'Journal', icon: BookOpen },
  { href: '/diagnose', label: 'Diagnostician', icon: ScanEye },
  { href: '/coach', label: 'Zen Coach', icon: MessageCircle },
  { href: '/checkin', label: 'Wisdom', icon: Flower2 },
];

// Bottom bar keeps five items so touch targets stay ≥44px on small phones.
const MOBILE_NAV = NAV.filter((n) => n.href !== '/journal');

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      {/* Sidebar — tablet & desktop */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-60 lg:w-64 flex-col glass-strong border-r border-white/70 px-5 py-7 z-40">
        <Link href="/" className="px-2" aria-label="GardZen home">
          <Logo withTagline />
        </Link>

        <nav className="mt-10 flex flex-col gap-1.5" aria-label="Primary">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold tracking-wide transition-colors duration-200',
                  active
                    ? 'bg-forest text-white shadow-ambient'
                    : 'text-ink/70 hover:bg-zen-50 hover:text-forest'
                )}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-4">
          <Link
            href="/coach"
            className="flex items-center justify-center gap-2 rounded-full bg-forest-deep text-white text-sm font-semibold px-4 py-3.5 hover:bg-forest transition-colors duration-200 shadow-ambient"
          >
            <LogoMark className="h-4 w-4 text-wasabi" />
            Consult AI Coach
          </Link>
          <p className="text-center text-[11px] text-ink/40 italic font-serif">
            In memory of Beatrice McCarthy
          </p>
        </div>
      </aside>

      {/* Top bar — mobile only */}
      <header className="md:hidden sticky top-0 z-40 glass-strong border-b border-white/70 px-4 py-3 flex items-center justify-between">
        <Link href="/" aria-label="GardZen home">
          <Logo />
        </Link>
        <Link
          href="/journal"
          className={cn(
            'flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors duration-200',
            isActive(pathname, '/journal')
              ? 'bg-forest text-white'
              : 'bg-zen-50 text-forest'
          )}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Journal
        </Link>
      </header>

      {/* Main content */}
      <main className="md:pl-60 lg:pl-64 pb-24 md:pb-0 min-h-screen">
        {children}
      </main>

      {/* Bottom tab bar — mobile only */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-strong border-t border-white/70 px-2 pb-[env(safe-area-inset-bottom)]"
        aria-label="Primary, mobile"
      >
        <div className="flex items-stretch justify-around">
          {MOBILE_NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 px-3 py-2.5 min-w-[56px] rounded-xl my-1.5 transition-colors duration-200',
                  active ? 'text-forest' : 'text-ink/50'
                )}
              >
                <span
                  className={cn(
                    'flex items-center justify-center h-8 w-12 rounded-full transition-colors duration-200',
                    active && 'bg-zen-100'
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-[10px] font-semibold tracking-wide">
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
