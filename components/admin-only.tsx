import { isAdmin } from "@/lib/club";
import { Suspense, type ReactNode } from "react";

async function AdminGate({ children }: { children: ReactNode }) {
  return (await isAdmin()) ? children : null;
}

/** Hides editing controls from non-admins. */
export function AdminOnly({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
