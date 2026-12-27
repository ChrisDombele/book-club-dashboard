export function ClubError({ message }: { message: string }) {
  return (
    <div className="border-t border-[hsl(var(--rule))] pt-4 text-sm">
      <p className="font-bold text-destructive">Could not load club data.</p>
      <p className="mt-2 text-muted-foreground">{message}</p>
    </div>
  );
}
