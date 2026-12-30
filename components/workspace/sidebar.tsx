'use client';

import { LogoutButton } from '@/components/logout-button';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/workspace/theme-toggle';
import { cn } from '@/lib/utils';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useState } from 'react';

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
  const [open, setOpen] = useState(false);

  return (
    <aside className="relative flex w-full flex-col border-b border-[hsl(var(--rule))] bg-[hsl(var(--margin))] text-[hsl(var(--sidebar-foreground))] md:sticky md:top-0 md:h-screen md:border-b-0">
      <div className="flex items-center justify-between px-6 py-4 md:block md:px-7 md:py-8">
        <Link href="/analytics" className="font-serif text-2xl leading-none">
          Cliterature
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="workspace-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </Button>
      </div>
      {/* Below md the menu is collapsed until opened; from md up it is always shown. */}
      <div
        id="workspace-menu"
        className={cn(
          'md:contents',
          open
            ? 'absolute inset-x-0 top-full z-50 flex flex-col border-b border-[hsl(var(--rule))] bg-[hsl(var(--margin))] pt-1 shadow-lg'
            : 'hidden',
        )}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) setOpen(false);
        }}
      >
        <nav className="flex flex-col gap-1 px-6 pb-3 md:px-7 md:pb-4">
          <Suspense fallback={<NavLinks pathname={null} />}>
            <CurrentNavLinks />
          </Suspense>
        </nav>
        <div className="flex flex-col items-stretch gap-1 px-6 pb-4 max-md:[&>button]:px-1 max-md:[&>button]:py-1.5 md:mt-auto md:gap-2 md:px-7 md:pb-8">
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}
