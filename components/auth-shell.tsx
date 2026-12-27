export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-background md:grid md:grid-cols-[minmax(16rem,22rem)_1px_minmax(0,1fr)]">
      <aside className="border-b border-[hsl(var(--rule))] bg-[hsl(var(--margin))] px-8 py-10 md:border-b-0 md:px-10 md:py-14">
        <p className="font-serif text-4xl leading-none tracking-tight">
          Cliterature
        </p>
        <p className="mt-4 max-w-[24ch] text-sm text-muted-foreground">
          Roster, books, and meeting notes for the club.
        </p>
      </aside>
      <div className="hidden bg-[hsl(var(--rule))] md:block" aria-hidden />
      <div className="px-8 py-10 md:px-16 md:py-14">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
