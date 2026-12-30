# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm install
npm run dev      # localhost:3000
npm run build    # also type-checks
npm run lint
npx next typegen && npx tsc --noEmit  # type-check only; typegen creates PageProps etc.
```

There is no test suite. `next` and the `@supabase/*` packages are declared as `latest`, so check `package-lock.json` for the actual versions.

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (a legacy anon key also works). Without them the proxy skips its auth check, and pages that query Supabase fail.

The Supabase CLI is a dev dependency (`npx supabase ...`). The migrations do not create `members`, `books`, `meetings` or `attendance`; those tables predate the migration history. A local database built only from `supabase/migrations` will therefore fail on the first migration.

## Architecture

A book club tracker (site title "Cliterature"): Next.js App Router, Supabase for auth and Postgres, Tailwind 3 and shadcn/ui. The README is the unmodified Supabase starter template and does not describe this app.

### Data flow

- **Reads:** pages in `app/(workspace)` call `getClubData()` in `lib/club.ts`, which loads all the club tables at once and returns an `error` string instead of throwing (render it with `ClubError`). Server pages pass plain data and a `canEdit` flag down to client components.
- **Writes:** all go through the server actions in `lib/club-actions.ts`. Each starts with `requireAdmin()` and ends with `refreshClub()`, which revalidates every workspace route; add new routes there. Some actions throw on failure and others return `{ error }`, so check which one a dialog expects.
- `lib/club.ts` is server-only (it uses cookies). Types and pure helpers that client components need belong in `lib/club-types.ts`.

`cacheComponents` is enabled in `next.config.ts`, so anything that reads cookies, `searchParams` or Supabase must sit inside a `<Suspense>` boundary. Pages follow a pattern of a synchronous page component wrapping an async `*Content` component.

### Auth and permissions

`proxy.ts` (this Next.js version's replacement for `middleware.ts`) refreshes the session and redirects signed-out users to `/auth/login`.

Any signed-in user can read everything; only admins can write. Admin means `app_metadata.role === "admin"` in the JWT. Never use `user_metadata`, which users can edit. The rule is enforced by RLS policies, and repeated in `requireAdmin()` and in the UI through `isAdmin()`/`canEdit`. A new table needs both grants and policies. RLS silently filters out blocked updates and deletes, so actions add `.select("id")` and treat zero rows as a failure.

### Membership and attendance rules

- A member has one `membership_periods` row per stay; a null `end_date` means they are still a member. A database exclusion constraint prevents overlapping stays. `members.join_date` and `members.status` are legacy columns that the app no longer reads. `add_member` still fills them in, and a later migration is meant to drop them.
- New members are created through the `add_member` RPC, so the member and their first stay are saved together.
- A missing `attendance` row means "Not recorded". Creating a meeting does not create attendance rows.
- All attendance stats come from `meetingRecords()` and `summarize()` in `lib/club-types.ts`. Change counting rules there, not in pages. Excused and unrecorded meetings do not count toward the attendance rate, and someone present outside their stays is a "Guest".
- Dates are `YYYY-MM-DD` strings compared as strings. "Today" is the `today` value from `getClubData()`, calculated in America/New_York; do not use the server's `new Date()`, which is UTC.

### Styling

Colors are HSL CSS variables in `app/globals.css`, with light and dark values, mapped in `tailwind.config.ts`. `--rule`, `--sidebar` and `--margin` are not mapped, so use them as `hsl(var(--rule))`. Headings use `font-serif`.

`app/protected` and `components/tutorial` are leftovers from the starter template, not part of the app.
