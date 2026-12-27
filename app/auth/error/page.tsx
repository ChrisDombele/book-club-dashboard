import { AuthShell } from "@/components/auth-shell";
import { Suspense } from "react";

async function ErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      {params?.error ? (
        <p className="text-sm text-muted-foreground">{params.error}</p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Something went wrong while signing in. Try again from the sign-in page.
        </p>
      )}
    </>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  return (
    <AuthShell>
      <div className="flex flex-col gap-3">
        <h1 className="font-serif text-3xl leading-tight">Could not sign in</h1>
        <Suspense>
          <ErrorContent searchParams={searchParams} />
        </Suspense>
      </div>
    </AuthShell>
  );
}
