import { AuthShell } from "@/components/auth-shell";
import Link from "next/link";

export default function Page() {
  return (
    <AuthShell>
      <div className="flex flex-col gap-3">
        <h1 className="font-serif text-3xl leading-tight">Check your email</h1>
        <p className="text-sm text-muted-foreground">
          Confirm your account from the email we sent, then sign in.
        </p>
        <Link
          href="/auth/login"
          className="mt-2 text-sm underline underline-offset-4"
        >
          Back to sign in
        </Link>
      </div>
    </AuthShell>
  );
}
