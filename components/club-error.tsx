export function ClubError({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-destructive/20 bg-card p-6 text-sm">
      <p className="font-medium text-destructive dark:text-red-400">Could not load club data.</p>
      <p className="mt-2 text-muted-foreground">{message}</p>
    </div>
  );
}
