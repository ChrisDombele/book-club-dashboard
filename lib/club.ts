import { createClient } from "@/lib/supabase/server";
import type { Attendance, Book, Meeting, Member } from "@/lib/club-types";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

// Reads app_metadata, which users cannot edit. Never use user_metadata here.
async function hasAdminRole(supabase: ServerClient) {
  const { data, error } = await supabase.auth.getClaims();
  return !error && data?.claims?.app_metadata?.role === "admin";
}

/** Whether to show editing controls. The database policies enforce access. */
export async function isAdmin() {
  return hasAdminRole(await createClient());
}

export async function requireAdmin() {
  const supabase = await createClient();
  if (!(await hasAdminRole(supabase))) {
    throw new Error("Only admins can make changes.");
  }
  return supabase;
}

/** Today as YYYY-MM-DD where the club meets. The server itself runs in UTC. */
function clubToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
  }).format(new Date());
}

export async function getClubData() {
  const supabase = await createClient();

  const [membersResult, booksResult, meetingsResult, attendanceResult] =
    await Promise.all([
      supabase
        .from("members")
        .select(
          "id, first_name, last_name, membership_periods(id, start_date, end_date)",
        )
        .order("last_name")
        .order("start_date", { referencedTable: "membership_periods" }),
      supabase.from("books").select("id, title, author").order("title"),
      supabase
        .from("meetings")
        .select("id, meeting_date, book_id, books(id, title, author)")
        .order("meeting_date"),
      supabase
        .from("attendance")
        .select("meeting_id, member_id, presence, read_book"),
    ]);

  const error =
    membersResult.error ||
    booksResult.error ||
    meetingsResult.error ||
    attendanceResult.error;

  // Longest-standing members first. The query already sorted by last name.
  const firstJoined = (member: Member) =>
    member.membership_periods[0]?.start_date ?? "9999";
  const members = ((membersResult.data ?? []) as Member[]).sort((a, b) =>
    firstJoined(a).localeCompare(firstJoined(b)),
  );

  return {
    error: error?.message ?? null,
    today: clubToday(),
    members,
    books: (booksResult.data ?? []) as Book[],
    meetings: (meetingsResult.data ?? []) as Meeting[],
    attendance: (attendanceResult.data ?? []) as Attendance[],
  };
}
