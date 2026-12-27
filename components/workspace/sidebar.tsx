'use client';

import { LogoutButton } from '@/components/logout-button';
import { ThemeToggle } from '@/components/workspace/theme-toggle';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';

const links = [
  { href: '/analytics', label: 'Analytics' },
  { href: '/members', label: 'Members' },
  { href: '/books', label: 'Books' },
  { href: '/attendance', label: 'Attendance' },
];

function NavLinks({ pathname }: { pathname: string | null }) {
  return links.map((link) => {
    const active =
      pathname === link.href || pathname?.startsWith(`${link.href}/`);
    return (
      <Link
        key={link.href}
        href={link.href}
        className={cn(
          'block px-1 py-1.5 text-sm underline-offset-4 hover:underline',
          active
            ? 'font-bold text-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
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
    <aside className="flex w-full flex-col border-b border-[hsl(var(--rule))] bg-[hsl(var(--margin))] text-[hsl(var(--sidebar-foreground))] md:sticky md:top-0 md:h-screen md:border-b-0">
      <div className="px-6 py-6 md:px-7 md:py-8">
        <Link href="/analytics" className="font-serif text-2xl leading-none">
          Cliterature
        </Link>
      </div>
      <nav className="flex gap-4 overflow-x-auto px-6 pb-3 md:flex-col md:gap-1 md:px-7 md:pb-4">
        <Suspense fallback={<NavLinks pathname={null} />}>
          <CurrentNavLinks />
        </Suspense>
      </nav>
      <div className="flex items-center gap-5 px-6 pb-4 md:mt-auto md:flex-col md:items-stretch md:gap-2 md:px-7 md:pb-8">
        <ThemeToggle />
        <LogoutButton />
      </div>
    </aside>
  );
}
