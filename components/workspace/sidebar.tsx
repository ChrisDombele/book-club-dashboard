'use client';

import { ThemeToggle } from '@/components/workspace/theme-toggle';
import { cn } from '@/lib/utils';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';

const links = [
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/members', label: 'Members', icon: Users },
  { href: '/books', label: 'Books', icon: BookMarked },
  { href: '/attendance', label: 'Attendance', icon: CalendarCheck },
];

function NavLinks({ pathname }: { pathname: string | null }) {
  return links.map((link) => {
    // Also matches pages inside a section, such as one member's page.
    const active =
      pathname === link.href || pathname?.startsWith(`${link.href}/`);
    const Icon = link.icon;
    return (
      <Link
        key={link.href}
        href={link.href}
        className={cn(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
          active
            ? 'bg-primary text-white shadow-sm'
            : 'text-white/75 hover:bg-white/10 hover:text-white',
        )}
      >
        <Icon className="h-4 w-4" />
        {link.label}
      </Link>
    );
  });
}

function CurrentNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

export function WorkspaceSidebar() {
  return (
    <aside className="flex w-full flex-col bg-[hsl(var(--sidebar))] text-[hsl(var(--sidebar-foreground))] md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold leading-none">Cliterature</p>
          <p className="mt-1 text-xs text-white/60">Reading workspace</p>
        </div>
      </div>
      <nav className="flex gap-2 overflow-x-auto px-3 pb-4 md:flex-col md:px-3">
        <p className="hidden px-3 pb-2 text-[11px] font-semibold tracking-[0.18em] text-white/40 md:block">
          WORKSPACE
        </p>
        {/* The address of a member's page isn't known until someone opens it. */}
        <Suspense fallback={<NavLinks pathname={null} />}>
          <CurrentNavLinks />
        </Suspense>
      </nav>
      <div className="border-t border-white/10 p-3 md:mt-auto">
        <ThemeToggle />
      </div>
    </aside>
  );
}
