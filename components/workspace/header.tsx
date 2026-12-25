import { LogoutButton } from "@/components/logout-button";
import { Badge } from "@/components/ui/badge";

export function WorkspaceHeader({ section }: { section: string }) {
  return (
    <header className="flex items-center justify-between border-b bg-card/80 px-6 py-4 backdrop-blur">
      <p className="text-sm text-muted-foreground">
        Workspace <span className="px-1">›</span>{" "}
        <span className="font-medium text-foreground">{section}</span>
      </p>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="rounded-full font-normal">
          Live data
        </Badge>
        <LogoutButton />
      </div>
    </header>
  );
}
