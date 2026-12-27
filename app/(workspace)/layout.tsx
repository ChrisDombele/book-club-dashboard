import { WorkspaceSidebar } from "@/components/workspace/sidebar";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[15.5rem_1px_minmax(0,1fr)]">
      <WorkspaceSidebar />
      <div className="hidden bg-[hsl(var(--rule))] md:block" aria-hidden />
      <div className="flex min-h-screen min-w-0 flex-col">{children}</div>
    </div>
  );
}
